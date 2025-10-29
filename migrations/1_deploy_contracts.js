const MentalHealthCare = artifacts.require("MentalHealthCare");

module.exports = function(deployer) {
  deployer.deploy(MentalHealthCare);
};