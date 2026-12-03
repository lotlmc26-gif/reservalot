
const ADMIN_EMAIL = 'lotlmc26@gmail.com';

const API_TOKEN = 'LOT-2026-EMAIL-RESERVAS-9f7c2a81d4e6b0c3a5f8192d7e4b6c0a';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');

    if (data.token !== API_TOKEN) {
      throw new Error('Acesso não autorizado.');
    }

    if (data.action === 'new_request') {
      enviarNovaSolicitacao_(data);
    } else if (data.action === 'decision') {
      enviarResultado_(data);
    } else {
      throw new Error('Ação inválida.');
    }

    return resposta_({ ok: true });
  } catch (error) {
    return resposta_({ ok: false, error: error.message });
  }
}

function enviarNovaSolicitacao_(data) {
  validarSolicitacao_(data);

  const subject = 'Nova solicitação de reserva — LOT';

  const body = [
    'Uma nova solicitação de reserva foi registrada.',
    '',
    'DADOS DO SOLICITANTE',
    'Nome: ' + data.name,
    'E-mail: ' + data.email,
    'Vínculo: ' + (data.role || 'Não informado'),
    '',
    'DADOS DA RESERVA',
    'Data: ' + data.date,
    'Horário: ' + data.start + ' às ' + data.end,
    'Finalidade: ' + data.purpose,
    '',
    'Situação: Pendente de aprovação',
    'Identificador: ' + data.requestId
  ].join('\n');

  const htmlBody = `
    <h2>Nova solicitação de reserva — LOT</h2>
    <p>Uma nova solicitação foi registrada e aguarda análise do gestor.</p>
    <h3>Dados do solicitante</h3>
    <p><b>Nome:</b> ${html_(data.name)}<br>
    <b>E-mail:</b> ${html_(data.email)}<br>
    <b>Vínculo:</b> ${html_(data.role || 'Não informado')}</p>
    <h3>Dados da reserva</h3>
    <p><b>Data:</b> ${html_(data.date)}<br>
    <b>Horário:</b> ${html_(data.start)} às ${html_(data.end)}<br>
    <b>Finalidade:</b> ${html_(data.purpose)}</p>
    <p><b>Situação:</b> Pendente de aprovação</p>
    <p><b>Identificador:</b> ${html_(data.requestId)}</p>
  `;

  enviarUmaVez_(
    'nova_' + data.requestId,
    () => MailApp.sendEmail({
      to: ADMIN_EMAIL,
      subject,
      body,
      htmlBody,
      name: 'Laboratório de Ondas e Termodinâmica — LOT'
    })
  );
}

function enviarResultado_(data) {
  validarSolicitacao_(data);

  if (!['approved', 'rejected', 'cancelled'].includes(data.status)) {
    throw new Error('Situação de reserva inválida.');
  }

  if (data.status === 'rejected' && !String(data.reason || '').trim()) {
    throw new Error('O motivo da rejeição é obrigatório.');
  }

  let situacao;
  let explicacao;
  let motivoHtml = '';
  let motivoTexto = '';

  if (data.status === 'approved') {
    situacao = 'APROVADA';
    explicacao = 'Sua solicitação de reserva foi aprovada pelo gestor.';
  } else if (data.status === 'rejected') {
    situacao = 'REJEITADA';
    explicacao = 'Sua solicitação de reserva foi rejeitada pelo gestor.';
    motivoTexto = '\nMotivo da rejeição: ' + data.reason;
    motivoHtml = `
      <p><b>Motivo da rejeição:</b><br>
      ${html_(data.reason).replace(/\n/g, '<br>')}</p>
    `;
  } else {
    situacao = 'CANCELADA';
    explicacao = 'Uma reserva anteriormente aprovada foi cancelada pelo gestor.';
  }

  const subject = data.status === 'cancelled'
    ? 'Cancelamento de reserva — LOT'
    : 'Resultado da solicitação de reserva — LOT';

  const body = [
    'Olá, ' + data.name + '.',
    '',
    explicacao,
    '',
    'Data: ' + data.date,
    'Horário: ' + data.start + ' às ' + data.end,
    'Finalidade: ' + data.purpose,
    motivoTexto,
    '',
    'Laboratório de Ondas e Termodinâmica — LOT'
  ].join('\n');

  const htmlBody = `
    <h2>${data.status === 'cancelled'
      ? 'Cancelamento de reserva — LOT'
      : 'Resultado da solicitação — LOT'}</h2>
    <p>Olá, ${html_(data.name)}.</p>
    <p>${html_(explicacao)}</p>
    <p><b>Situação:</b> ${situacao}<br>
    <b>Data:</b> ${html_(data.date)}<br>
    <b>Horário:</b> ${html_(data.start)} às ${html_(data.end)}<br>
    <b>Finalidade:</b> ${html_(data.purpose)}</p>
    ${motivoHtml}
    <p>Laboratório de Ondas e Termodinâmica — LOT</p>
  `;

  enviarUmaVez_(
    'resultado_' + data.requestId + '_' + data.status,
    () => MailApp.sendEmail({
      to: data.email,
      subject,
      body,
      htmlBody,
      name: 'Laboratório de Ondas e Termodinâmica — LOT',
      replyTo: ADMIN_EMAIL
    })
  );
}

function validarSolicitacao_(data) {
  const campos = [
    'requestId',
    'name',
    'email',
    'date',
    'start',
    'end',
    'purpose'
  ];

  campos.forEach(campo => {
    if (!String(data[campo] || '').trim()) {
      throw new Error('Campo obrigatório ausente: ' + campo);
    }
  });

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    throw new Error('E-mail do solicitante inválido.');
  }
}

function enviarUmaVez_(key, callback) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const properties = PropertiesService.getScriptProperties();

    if (properties.getProperty(key) === 'sent') {
      return;
    }

    callback();
    properties.setProperty(key, 'sent');
  } finally {
    lock.releaseLock();
  }
}

function html_(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function resposta_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
