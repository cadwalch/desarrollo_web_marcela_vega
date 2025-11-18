const validarNota = (valor) => {
  if (!valor) return false;
  let n = parseInt(valor);
  return Number.isInteger(n) && n >= 1 && n <= 7;
};

let modal = document.getElementById("modal-evaluar");
let spanCerrar = document.querySelector("#modal-evaluar .close");
let selectNota = document.getElementById("select-nota");
let btnEnviarNota = document.getElementById("btn-enviar-nota");
let hiddenAvisoId = document.getElementById("modal-aviso-id");


const abrirModal = (avisoId) => {
  hiddenAvisoId.value = avisoId;
  selectNota.value = "";
  modal.style.display = "block";
};

const cerrarModal = () => {
  modal.style.display = "none";
};


spanCerrar.onclick = cerrarModal;

modal.onclick = (event) => {
  if (event.target === modal) cerrarModal();
};

btnEnviarNota.addEventListener("click", async () => {
  let avisoId = hiddenAvisoId.value;
  let nota = selectNota.value;

  if (!validarNota(nota)) {
    alert("La nota debe ser un número entero entre 1 y 7.");
    return;
  }

  try {
    let response = await fetch(`/api/avisos/${avisoId}/nota`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ nota })
    });

    let data = await response.json();

    if (data.ok) {

      let fila = document.querySelector(`button[data-aviso-id="${avisoId}"]`)
                    .closest("tr");

      let columnaNota = fila.children[fila.children.length - 2];
      columnaNota.textContent = data.promedio.toFixed(2);

      cerrarModal();
      alert("Nota registrada con éxito.");
      
    } else {
      alert("Ocurrió un error al registrar la nota.");
    }

  } catch (e) {
    console.error(e);
    alert("Error al conectar con el servidor.");
  }
});

const botones = document.getElementsByClassName("evaluar-btn");

for (let b of botones) {
  b.addEventListener("click", (event) => {
    let avisoId = event.target.getAttribute("data-aviso-id");
    abrirModal(avisoId);
  });
}
