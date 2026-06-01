// Horários de trabalho
// Dom–Sex, das 10h às 21h (última sessão 20:00)
// Seg–Sex: slots até 18:00 já ocupados; disponíveis a partir de 18:30
// Domingo: todos os slots disponíveis (10:00–20:00)

const DIAS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES_PT = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

let semanaOffset = 0;

function gerarSlots(date) {
  const dia = date.getDay(); // 0=Dom, 6=Sáb
  if (dia === 6) return null; // Sábado: não atende

  const slots = [];
  for (let h = 10; h <= 20; h++) {
    for (let m of [0, 30]) {
      if (h === 20 && m === 30) continue;
      const label = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;

      let livre;
      if (dia === 0) {
        // Domingo: todos livres
        livre = true;
      } else {
        // Seg–Sex: livre apenas a partir de 18:30
        livre = h > 18 || (h === 18 && m >= 30);
      }

      slots.push({ label, livre });
    }
  }
  return slots;
}

function getSegundaFeira(offset) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const diaSemana = hoje.getDay();
  // Começa no domingo da semana atual
  const domingo = new Date(hoje);
  domingo.setDate(hoje.getDate() - diaSemana + (offset * 7));
  return domingo;
}

function renderAgenda() {
  const grid = document.getElementById('agendaGrid');
  const periodo = document.getElementById('agendaPeriodo');
  const btnPrev = document.getElementById('btnPrev');

  const inicio = getSegundaFeira(semanaOffset);
  const fim = new Date(inicio);
  fim.setDate(inicio.getDate() + 6);

  periodo.textContent = `${inicio.getDate()} ${MESES_PT[inicio.getMonth()]} – ${fim.getDate()} ${MESES_PT[fim.getMonth()]}`;
  btnPrev.disabled = semanaOffset <= 0;

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  grid.innerHTML = '';

  for (let i = 0; i < 7; i++) {
    const data = new Date(inicio);
    data.setDate(inicio.getDate() + i);

    const dia = document.createElement('div');
    dia.className = 'agenda-dia';

    const ehHoje = data.getTime() === hoje.getTime();
    const ehSabado = data.getDay() === 6;
    const ehPassado = data < hoje;

    if (ehHoje) dia.classList.add('agenda-dia-hoje');
    if (ehSabado) dia.classList.add('agenda-dia-sabado');

    const header = document.createElement('div');
    header.className = 'agenda-dia-header';
    header.innerHTML = `<div class="agenda-dia-nome">${DIAS_PT[data.getDay()]}</div><div class="agenda-dia-data">${data.getDate()}</div>`;
    dia.appendChild(header);

    const slotsDiv = document.createElement('div');
    slotsDiv.className = 'agenda-slots';

    if (ehSabado) {
      slotsDiv.innerHTML = '<div style="padding:0.5rem;text-align:center;font-size:0.7rem;color:#ccc;">—</div>';
    } else {
      const slots = gerarSlots(data);
      slots.forEach(slot => {
        const btn = document.createElement('button');
        btn.className = 'slot ' + (slot.livre && !ehPassado ? 'slot-livre' : 'slot-ocupado');
        btn.textContent = slot.label;
        if (slot.livre && !ehPassado) {
          const dataStr = `${DIAS_PT[data.getDay()]}, ${data.getDate()}/${data.getMonth()+1} às ${slot.label}`;
          btn.onclick = () => abrirModal(dataStr);
        } else {
          btn.disabled = true;
        }
        slotsDiv.appendChild(btn);
      });
    }

    dia.appendChild(slotsDiv);
    grid.appendChild(dia);
  }
}

function changeWeek(dir) {
  if (semanaOffset + dir < 0) return;
  semanaOffset += dir;
  renderAgenda();
}

document.addEventListener('DOMContentLoaded', renderAgenda);
