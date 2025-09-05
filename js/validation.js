const validateName = (name) => {
  if(!name) return false;
  let lengthValid = name.trim().length >= 3 && name.trim().length <= 200;
  return lengthValid;
}

const validateTipo = (value) => value === "gato" || value === "perro";

const validateUDM = (value) => value === "meses" || value === "años";


const validateEnteroMin1 = (value) => {
  const s = String(value ?? "").trim();
  if (s === "") return false;
  if (!/^\d+$/.test(s)) return false;
  const n = Number(s);
  return Number.isInteger(n) && n >= 1;
};


function validateFotos() {
  const inputs = document.querySelectorAll('input[name="foto[]"]');
  let total = 0;

  for (const inp of inputs) {
    const file = inp.files[0];
    if (file) {
      total++;
      if (!file.type.startsWith('image/')) return false; 
    }
  }
  return total >= 1 && total <= 5;
}

const validateCantidadEdad = (cantidad, edad) => {
  
  const cant = validateEnteroMin1(cantidad);
  const age = validateEnteroMin1(edad);

  if (!validateEnteroMin1(cant)) setInvalidInput("Cantidad");
  if (!validateEnteroMin1(age))  setInvalidInput("Edad");

  return {cant, age};
};

const validateEmail = (email) => {
  if (!email) return false;
  let lengthValid = email.length <= 100;
  let re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  let formatValid = re.test(email);
  return lengthValid && formatValid;
};

const validateSector = (sector) => {
  let lengthValid = sector.trim().length <= 100;
  return lengthValid;
}

const validatePhoneNumber = (phoneNumber) => {
  const s = (phoneNumber ?? "").trim();
  if (s === "") return true;

  let re = /^\+569\.\d{8}$/;
  let formatValid = re.test(phoneNumber);
  return formatValid;
};

const validateSelect = (select) => {
  if(!select) return false;
  return true
}

const validateFechaEntrega = (e) => {
  if (!e || !e.value) return false;
  return !e.min || e.value >= e.min;
};

const validateForm = () => {
  let myForm = document.forms["myForm"];
  let email = myForm["email"].value;
  let phoneNumber = myForm["phone"].value;
  let name = myForm["nombre"].value;
  let sector = myForm["sector"].value;
  let region = myForm["select-region"].value;
  let comuna = myForm["select-comuna"].value;
  let tipo = myForm["tipo"].value;
  let udm = myForm["udm"].value;
  let age = myForm["edad"].value;
  let cant = myForm["cantidad"].value;
  let fecha = myForm["Fecha"]
;

  let invalidInputs = [];
  let isValid = true;
  const setInvalidInput = (inputName) => {
    invalidInputs.push(inputName);
    isValid &&= false;
  };

  // lógica de validación

   if (!validateFechaEntrega(fecha)) {
    setInvalidInput("Fecha de entrega (no puede ser una fecha pasada)");
  }

  if (!validateFotos()) {
    setInvalidInput("Fotos (1 a 5 imágenes)");
  }

  if (!validateUDM(udm)) {
    setInvalidInput("Unidad de medida de edad (debe ser Meses o Años)"); 
  }
  if (!validateEnteroMin1(cant)) {
    setInvalidInput("Cantidad (debe ser un número entero desde 1)");
  }
  if (!validateEnteroMin1(age)) {
    setInvalidInput("Edad (debe ser un número entero desde 1)");
  }
  if (!validateSelect(region)) {
    setInvalidInput("Region");
  }
  if (!validateSelect(comuna)) {
    setInvalidInput("Comuna");
  }
   if (!validateSector(sector)) {
    setInvalidInput("Sector");
  }
  if (!validateName(name)) {
    setInvalidInput("Nombre");
  }
  if (!validateEmail(email)) {
    setInvalidInput("Email no es válido");
  }
  if (!validatePhoneNumber(phoneNumber)) {
    setInvalidInput("Número de teléfono no válido, debe ser de forma (+569.XXXXXXXX)");
  }
  if (!validateTipo(tipo)) {
  setInvalidInput("Tipo de animal"); 
}

  let validationBox = document.getElementById("val-box");
  let validationMessageElem = document.getElementById("val-msg");
  let validationListElem = document.getElementById("val-list");
  

  if (!isValid) {
    validationListElem.textContent = "";
    for (input of invalidInputs) {
      let listElement = document.createElement("li");
      listElement.innerText = input;
      validationListElem.append(listElement);
    }
    validationMessageElem.innerText = "Los siguientes campos son inválidos:";
    validationBox.style.backgroundColor = "#ffdddd";
    validationBox.style.borderLeftColor = "#b12760ff";
    validationBox.hidden = false;
  } else {
    myForm.style.display = "none";
    validationMessageElem.innerText = "Formulario válido. ¿Deseas enviarlo o volver?";
    validationListElem.innerHTML = ""; 
    validationBox.style.backgroundColor = "#ddffdd";
    validationBox.style.borderLeftColor = "#ff00eaff";
    let submitButton = document.createElement("button"); 
    submitButton.innerText = "Enviar";
    submitButton.style.marginRight = "10px";

    let backButton = document.createElement("button");
    backButton.innerText = "Volver";

  
    submitButton.addEventListener("click", () => {
      validationMessageElem.innerText = "Hemos recibido la información de adopción, ¡muchas gracias y suerte!";
      
      validationListElem.innerHTML = "";

      let homeButton = document.createElement("button");
      homeButton.innerText = "Volver al inicio";
      homeButton.addEventListener("click", () => {
        window.location.href = 'index.html'; 
      });

      validationListElem.appendChild(homeButton);
    });

    backButton.addEventListener("click", () => {
      myForm.style.display = "block";
      validationBox.hidden = true;
    });

    validationListElem.appendChild(submitButton); 
    validationListElem.appendChild(backButton);

    validationBox.hidden = false;
  }
};


let submitBtn = document.getElementById("submit-btn");
submitBtn.addEventListener("click", validateForm);
