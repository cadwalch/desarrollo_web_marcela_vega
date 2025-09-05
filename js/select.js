const SOCIAL_MEDIA = [
  { value: "whatsapp",  label: "Whatsapp" },
  { value: "telegram",  label: "Telegram" },
  { value: "x",         label: "X" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok",    label: "Tiktok" },
  { value: "otra",      label: "Otra" },
];

const poblarSocial = () => {
  const select = document.getElementById("select-social");
  if (!select) return;
  select.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
  SOCIAL_MEDIA.forEach(({ value, label }) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label;
    select.appendChild(opt);
  });
};

const poblarRegiones = () => {
  const select = document.getElementById('select-region');
  if (!select) return;
  select.querySelectorAll('option:not([value=""])').forEach(o => o.remove());

  for (const r of region_comuna.regiones) {
    const option = document.createElement('option');
    option.value = String(r.numero);
    option.textContent = r.nombre;
    select.appendChild(option);
  }
};

const updateComunas = () => {
  const regionSelect = document.getElementById('select-region');
  const comunaSelect = document.getElementById('select-comuna');
  if (!regionSelect || !comunaSelect ) return;

  comunaSelect.innerHTML = '<option value="">Seleccione una comuna</option>';
  const selectedNumero = regionSelect.value;
  if (!selectedNumero) return;

  const region = region_comuna.regiones.find(r => String(r.numero) === selectedNumero);
  if (!region) return;

  region.comunas.forEach(c => {
    const option = document.createElement('option');
    option.value = String(c.id);
    option.textContent = c.nombre;
    comunaSelect.appendChild(option);
  });
};

document.getElementById('add-photo').addEventListener('click', () => {
  const next = document.querySelector('.photos input[type="file"][hidden]');
  const btn  = document.getElementById('add-photo');

  if (next) {
    next.hidden = false;
    next.click();
  }

  if (!document.querySelector('.photos input[type="file"][hidden]')) {
    btn.disabled = true;
  }
});


function changeArguments() {
  const socialSelect   = document.getElementById("select-social");
  const socialLabel    = document.querySelector("label[for='socialmedia']");
  const socialTextarea = document.getElementById("socialmedia");
  if (!socialSelect || !socialLabel || !socialTextarea) return;

  const show = socialSelect.value !== "";
  socialLabel.style.display = show ? "block" : "none";
  socialTextarea.style.display = show ? "block" : "none";
}

function initFechaEntrega() {
  const fecha = document.getElementById("Fecha");
  if (!fecha) return;
  const d = new Date();
  d.setMinutes(d.getMinutes() + 180);
  d.setSeconds(0, 0);
  const local = new Date(d.getTime() - d.getTimezoneOffset()*60000)
                  .toISOString().slice(0,16);

  fecha.value = local;
  fecha.min   = local; 
}

window.addEventListener('DOMContentLoaded', () => {
  poblarRegiones();
  poblarSocial();
  updateComunas();
  changeArguments();
  initFechaEntrega();

  document.getElementById('select-region')?.addEventListener('change', updateComunas);
  document.getElementById('select-social')?.addEventListener('change', changeArguments);
});
