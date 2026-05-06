const validator = require('validator');

const validate = (data)=>{         //data is req.body
    const mandatoryFields = ['firstName', 'emailId', 'password'];
    const isAllowed = mandatoryFields.every((k)=> Object.keys(data).includes(k));      //Object.keys(data) gets an array of all keys present in the data object.

    if(!isAllowed)
        throw new Error("Some field missing");

    if(!validator.isEmail(data.emailId))
        throw new Error("Invalid Email")

    if(!validator.isStrongPassword(data.password))
        throw new Error("Weak password")

}


module.exports = validate;