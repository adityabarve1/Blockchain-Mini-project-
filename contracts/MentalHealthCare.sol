// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MentalHealthCare {
    // Structures
    struct Patient {
        string name;
        uint256 age;
        string gender;
        bool isRegistered;
        address[] authorizedTherapists;
    }

    struct Therapist {
        string name;
        string specialization;
        string license;
        bool isVerified;
        uint256 consultationFee;
    }

    struct MentalHealthRecord {
        uint256 recordId;
        address patientAddress;
        address therapistAddress;
        string diagnosis;
        string prescription;
        string notes;
        uint256 timestamp;
        bool isConfidential;
    }

    struct Appointment {
        uint256 appointmentId;
        address patient;
        address therapist;
        uint256 timestamp;
        bool isConfirmed;
        bool isCompleted;
        string status; // "Scheduled", "Completed", "Cancelled"
    }

    // State Variables
    address public admin;
    uint256 private recordCount;
    uint256 private appointmentCount;
    
    mapping(address => Patient) public patients;
    mapping(address => Therapist) public therapists;
    mapping(uint256 => MentalHealthRecord) public records;
    mapping(uint256 => Appointment) public appointments;
    mapping(address => mapping(address => bool)) public patientTherapistAuth;

    // Events
    event PatientRegistered(address indexed patientAddress, string name);
    event TherapistRegistered(address indexed therapistAddress, string name, string specialization);
    event TherapistVerified(address indexed therapistAddress);
    event AppointmentScheduled(uint256 indexed appointmentId, address patient, address therapist, uint256 timestamp);
    event AppointmentStatusChanged(uint256 indexed appointmentId, string status);
    event RecordCreated(uint256 indexed recordId, address patient, address therapist);
    event TherapistAuthorized(address indexed patient, address indexed therapist);
    event TherapistAuthorizationRevoked(address indexed patient, address indexed therapist);
    event AdminTransferred(address indexed previousAdmin, address indexed newAdmin);

    // Constructor
    constructor() {
        admin = msg.sender;
    }

    // Modifiers
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier onlyTherapist() {
        require(therapists[msg.sender].isVerified, "Only verified therapists can perform this action");
        _;
    }

    modifier onlyPatient() {
        require(patients[msg.sender].isRegistered, "Only registered patients can perform this action");
        _;
    }

    // Role checking functions
    function getUserRole(address user) public view returns (uint256) {
        if (user == admin) return 3; // Admin
        if (therapists[user].isVerified) return 2; // Therapist
        if (patients[user].isRegistered) return 1; // Patient
        return 0; // No role
    }

    // Admin Functions
    function transferAdmin(address newAdmin) public onlyAdmin {
        require(newAdmin != address(0), "Invalid address");
        require(newAdmin != admin, "Already the admin");
        
        address previousAdmin = admin;
        admin = newAdmin;
        emit AdminTransferred(previousAdmin, newAdmin);
    }

    // Patient Functions
    function registerPatient(string memory _name, uint256 _age, string memory _gender) public {
        require(!patients[msg.sender].isRegistered, "Patient already registered");
        require(getUserRole(msg.sender) == 0, "Address already has a role");
        
        patients[msg.sender] = Patient({
            name: _name,
            age: _age,
            gender: _gender,
            isRegistered: true,
            authorizedTherapists: new address[](0)
        });
        
        emit PatientRegistered(msg.sender, _name);
    }

    function authorizeTherapist(address _therapist) public onlyPatient {
        require(therapists[_therapist].isVerified, "Therapist not verified");
        require(!patientTherapistAuth[msg.sender][_therapist], "Therapist already authorized");
        
        patientTherapistAuth[msg.sender][_therapist] = true;
        patients[msg.sender].authorizedTherapists.push(_therapist);
        
        emit TherapistAuthorized(msg.sender, _therapist);
    }

    function revokeTherapistAuthorization(address _therapist) public onlyPatient {
        require(patientTherapistAuth[msg.sender][_therapist], "Therapist not authorized");
        
        patientTherapistAuth[msg.sender][_therapist] = false;
        
        // Remove from authorizedTherapists array
        address[] storage authorizedTherapists = patients[msg.sender].authorizedTherapists;
        for (uint i = 0; i < authorizedTherapists.length; i++) {
            if (authorizedTherapists[i] == _therapist) {
                authorizedTherapists[i] = authorizedTherapists[authorizedTherapists.length - 1];
                authorizedTherapists.pop();
                break;
            }
        }
        
        emit TherapistAuthorizationRevoked(msg.sender, _therapist);
    }

    // Therapist Functions
    function registerTherapist(
        string memory _name,
        string memory _specialization,
        string memory _license,
        uint256 _consultationFee
    ) public {
        require(!therapists[msg.sender].isVerified, "Therapist already registered");
        require(getUserRole(msg.sender) == 0, "Address already has a role");
        
        therapists[msg.sender] = Therapist({
            name: _name,
            specialization: _specialization,
            license: _license,
            isVerified: false,
            consultationFee: _consultationFee
        });
    }

    function verifyTherapist(address _therapist) public onlyAdmin {
        require(!therapists[_therapist].isVerified, "Therapist already verified");
        therapists[_therapist].isVerified = true;
        
        emit TherapistRegistered(
            _therapist,
            therapists[_therapist].name,
            therapists[_therapist].specialization
        );
        emit TherapistVerified(_therapist);
    }

    function createHealthRecord(
        address _patient,
        string memory _diagnosis,
        string memory _prescription,
        string memory _notes,
        bool _isConfidential
    ) public onlyTherapist {
        require(patientTherapistAuth[_patient][msg.sender], "Not authorized for this patient");
        
        recordCount++;
        records[recordCount] = MentalHealthRecord({
            recordId: recordCount,
            patientAddress: _patient,
            therapistAddress: msg.sender,
            diagnosis: _diagnosis,
            prescription: _prescription,
            notes: _notes,
            timestamp: block.timestamp,
            isConfidential: _isConfidential
        });
        
        emit RecordCreated(recordCount, _patient, msg.sender);
    }

    // Appointment Functions
    function scheduleAppointment(address _therapist, uint256 _timestamp) public onlyPatient {
        require(therapists[_therapist].isVerified, "Therapist not verified");
        require(_timestamp > block.timestamp, "Cannot schedule in the past");
        
        appointmentCount++;
        appointments[appointmentCount] = Appointment({
            appointmentId: appointmentCount,
            patient: msg.sender,
            therapist: _therapist,
            timestamp: _timestamp,
            isConfirmed: false,
            isCompleted: false,
            status: "Scheduled"
        });
        
        emit AppointmentScheduled(appointmentCount, msg.sender, _therapist, _timestamp);
        emit AppointmentStatusChanged(appointmentCount, "Scheduled");
    }

    function confirmAppointment(uint256 _appointmentId) public onlyTherapist {
        require(appointments[_appointmentId].therapist == msg.sender, "Not your appointment");
        require(!appointments[_appointmentId].isConfirmed, "Already confirmed");
        
        appointments[_appointmentId].isConfirmed = true;
        appointments[_appointmentId].status = "Confirmed";
        
        emit AppointmentStatusChanged(_appointmentId, "Confirmed");
    }

    function completeAppointment(uint256 _appointmentId) public onlyTherapist {
        require(appointments[_appointmentId].therapist == msg.sender, "Not your appointment");
        require(appointments[_appointmentId].isConfirmed, "Appointment not confirmed");
        require(!appointments[_appointmentId].isCompleted, "Already completed");
        
        appointments[_appointmentId].isCompleted = true;
        appointments[_appointmentId].status = "Completed";
        
        emit AppointmentStatusChanged(_appointmentId, "Completed");
    }

    function cancelAppointment(uint256 _appointmentId) public {
        require(
            appointments[_appointmentId].patient == msg.sender || 
            appointments[_appointmentId].therapist == msg.sender,
            "Not authorized to cancel this appointment"
        );
        require(
            keccak256(bytes(appointments[_appointmentId].status)) == keccak256(bytes("Scheduled")) ||
            keccak256(bytes(appointments[_appointmentId].status)) == keccak256(bytes("Confirmed")),
            "Appointment cannot be cancelled"
        );
        
        appointments[_appointmentId].status = "Cancelled";
        emit AppointmentStatusChanged(_appointmentId, "Cancelled");
    }

    // Getter Functions
    function getPatientRecords(address _patient) public view returns (uint256[] memory) {
        require(
            msg.sender == _patient || 
            patientTherapistAuth[_patient][msg.sender] || 
            msg.sender == admin,
            "Unauthorized access"
        );
        
        uint256[] memory patientRecords = new uint256[](recordCount);
        uint256 currentIndex = 0;
        
        for (uint256 i = 1; i <= recordCount; i++) {
            if (records[i].patientAddress == _patient) {
                patientRecords[currentIndex] = i;
                currentIndex++;
            }
        }
        
        return patientRecords;
    }

    function getPatientAppointments(address _patient) public view returns (uint256[] memory) {
        require(
            msg.sender == _patient || 
            msg.sender == admin,
            "Unauthorized access"
        );
        
        uint256[] memory patientAppointments = new uint256[](appointmentCount);
        uint256 currentIndex = 0;
        
        for (uint256 i = 1; i <= appointmentCount; i++) {
            if (appointments[i].patient == _patient) {
                patientAppointments[currentIndex] = i;
                currentIndex++;
            }
        }
        
        return patientAppointments;
    }

    function getTherapistAppointments(address _therapist) public view returns (uint256[] memory) {
        require(
            msg.sender == _therapist || 
            msg.sender == admin,
            "Unauthorized access"
        );
        
        uint256[] memory therapistAppointments = new uint256[](appointmentCount);
        uint256 currentIndex = 0;
        
        for (uint256 i = 1; i <= appointmentCount; i++) {
            if (appointments[i].therapist == _therapist) {
                therapistAppointments[currentIndex] = i;
                currentIndex++;
            }
        }
        
        return therapistAppointments;
    }

    function getPatientDetails(address _patient) public view returns (
        string memory name,
        uint256 age,
        string memory gender,
        bool isRegistered,
        address[] memory authorizedTherapists
    ) {
        require(
            msg.sender == _patient || 
            patientTherapistAuth[_patient][msg.sender] || 
            msg.sender == admin,
            "Unauthorized access"
        );
        
        Patient storage patient = patients[_patient];
        return (
            patient.name,
            patient.age,
            patient.gender,
            patient.isRegistered,
            patient.authorizedTherapists
        );
    }

    function getTherapistDetails(address _therapist) public view returns (
        string memory name,
        string memory specialization,
        string memory license,
        bool isVerified,
        uint256 consultationFee
    ) {
        Therapist storage therapist = therapists[_therapist];
        return (
            therapist.name,
            therapist.specialization,
            therapist.license,
            therapist.isVerified,
            therapist.consultationFee
        );
    }
}