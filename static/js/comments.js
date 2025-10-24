const validateCommentName = (s) => {
  const v = (s ?? "").trim();
  return v.length >= 3 && v.length <= 80;
};

const validateCommentText = (s) => {
  const v = (s ?? "").trim();
  return v.length >= 5;
};

const showErrors = (errors) => {
  const box = document.getElementById("val-box-com");
  const msg = document.getElementById("val-msg-com");
  const list = document.getElementById("val-list-com");
  list.textContent = "";
  errors.forEach((e) => {
    const li = document.createElement("li");
    li.innerText = e;
    list.appendChild(li);
  });
  msg.innerText = "Los siguientes campos son inválidos:";
  box.style.backgroundColor = "#ff00b3ff";
  box.style.borderLeftColor = "#b12760ff";
  box.hidden = false;
};

const clearErrors = () => {
  const box = document.getElementById("val-box-com");
  const list = document.getElementById("val-list-com");
  const msg = document.getElementById("val-msg-com");
  list.textContent = "";
  msg.textContent = "";
  box.hidden = true;
};

const avisoId = document.getElementById("aviso-id").value;
const ulComentarios = document.getElementById("lista-comentarios");

const renderComentario = (c) => {
  const li = document.createElement("li");
  li.className = "comentario-item";
  li.innerHTML = `
    <div class="comentario-fecha">${c.fecha}</div>
    <div class="comentario-nombre"><strong>${c.nombre}</strong></div>
    <div class="comentario-texto">${escapeHtml(c.texto)}</div>
  `;
  return li;
};

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const loadComentarios = () =>
  fetch(`/api/avisos/${avisoId}/comments`)
    .then((r) => r.json())
    .then((payload) => {
      ulComentarios.textContent = "";
      if (payload.ok) {
        payload.data.forEach((c) => ulComentarios.appendChild(renderComentario(c)));
      } else {
        console.error("Error GET comentarios:", payload.errors);
      }
    })
    .catch((e) => console.error("Error GET comentarios:", e));

loadComentarios();

document.getElementById("btn-agregar-com").addEventListener("click", () => {
  clearErrors();

  const nombre = document.getElementById("com-nombre").value;
  const texto  = document.getElementById("com-texto").value;

  let errores = [];
  if (!validateCommentName(nombre)) errores.push("Nombre (3 a 80 caracteres).");
  if (!validateCommentText(texto))  errores.push("Comentario (mínimo 5 caracteres).");

  if (errores.length > 0) {
    showErrors(errores);
    return;
  }

  fetch(`/api/avisos/${avisoId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    cache: "no-cache",
    body: JSON.stringify({ nombre, texto }),
  })
    .then(async (r) => {
      const payload = await r.json().catch(() => ({}));
      if (!r.ok || !payload.ok) {
        const error = payload.errors ?? ["Error al guardar el comentario."];
        showErrors(error);
        throw new Error("Respuesta no OK");
      }
      ulComentarios.prepend(renderComentario(payload.data));
      document.getElementById("com-texto").value = "";
    })
    .catch((e) => console.error("Error POST comentario:", e));
});
