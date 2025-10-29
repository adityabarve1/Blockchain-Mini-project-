// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MentalHealth {
    struct Record {
        string patientName;
        string diagnosis;
        string treatment;
        uint256 timestamp;
        address therapist;
        bool isActive;
    }

    struct Therapist {
        string name;
        string credentials;
        bool isRegistered;
    }

    mapping(address => Record[]) private patientRecords;
    mapping(address => Therapist) public therapists;
    mapping(address => mapping(address => bool)) private patientTherapistAccess;
    
    address public owner;
    
    event RecordCreated(address indexed patient, address indexed therapist, uint256 timestamp);
    event TherapistRegistered(address indexed therapist, string name);
    event AccessGranted(address indexed patient, address indexed therapist);
    event AccessRevoked(address indexed patient, address indexed therapist);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyRegisteredTherapist() {
        require(therapists[msg.sender].isRegistered, "Only registered therapists can perform this action");
        _;
    }

    function registerTherapist(address _therapist, string memory _name, string memory _credentials) public onlyOwner {
        require(!therapists[_therapist].isRegistered, "Therapist already registered");
        
        therapists[_therapist] = Therapist({
            name: _name,
            credentials: _credentials,
            isRegistered: true
        });
        
        emit TherapistRegistered(_therapist, _name);
    }

    function createRecord(
        address _patient,
        string memory _patientName,
        string memory _diagnosis,
        string memory _treatment
    ) public onlyRegisteredTherapist {
        require(patientTherapistAccess[_patient][msg.sender], "No access to create record for this patient");
        
        Record memory newRecord = Record({
            patientName: _patientName,
            diagnosis: _diagnosis,
            treatment: _treatment,
            timestamp: block.timestamp,
            therapist: msg.sender,
            isActive: true
        });
        
        patientRecords[_patient].push(newRecord);
        emit RecordCreated(_patient, msg.sender, block.timestamp);
    }

    function grantAccess(address _therapist) public {
        require(therapists[_therapist].isRegistered, "Therapist not registered");
        patientTherapistAccess[msg.sender][_therapist] = true;
        emit AccessGranted(msg.sender, _therapist);
    }

    function revokeAccess(address _therapist) public {
        patientTherapistAccess[msg.sender][_therapist] = false;
        emit AccessRevoked(msg.sender, _therapist);
    }

    function getRecordCount(address _patient) public view returns (uint256) {
        require(msg.sender == _patient || patientTherapistAccess[_patient][msg.sender], "Unauthorized access");
        return patientRecords[_patient].length;
    }

    function getRecord(address _patient, uint256 _index) public view returns (
        string memory patientName,
        string memory diagnosis,
        string memory treatment,
        uint256 timestamp,
        address therapist
    ) {
        require(msg.sender == _patient || patientTherapistAccess[_patient][msg.sender], "Unauthorized access");
        require(_index < patientRecords[_patient].length, "Record does not exist");
        
        Record memory record = patientRecords[_patient][_index];
        return (
            record.patientName,
            record.diagnosis,
            record.treatment,
            record.timestamp,
            record.therapist
        );
    }
}