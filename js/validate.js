

export function validateName(username){
    username.setCustomValidity("");
    if (username.validity.tooShort) {    
        username.setCustomValidity(`Name too short, must contain at least ${username.minLength} characters`);
    }else if (username.validity.tooLong) {
        username.setCustomValidity(`Name too long, maximum ${username.maxLength} characters`);
    }else if(username.validity.valueMissing) {
        username.setCustomValidity("Please fill in a name field.");
    }else if (/[:<>"\\/]/.test(username.value)) {
        username.setCustomValidity("Invalid Characters used");
    }else if (!username.value.trim()) {
        username.setCustomValidity("Invalid Characters");
    }
}
export function validateEmail(email){
    email.setCustomValidity("");
    if (email.validity.typeMismatch) {    
        email.setCustomValidity("Enter a valid email address");
    } else if(email.validity.valueMissing) {
        email.setCustomValidity("Please fill in an email field.");
    }
}
export function validateDate(dueDate) {
    dueDate.setCustomValidity("");
    if (dueDate.validity.rangeUnderflow) {
        dueDate.setCustomValidity("No past dates allowed.")
    } else if (dueDate.rangeOverflow) {
        dueDate.setCustomValidity(`${dueDate.max} days - Maximum loan duration.`)
    }
}

 
