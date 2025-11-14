// backend/utils/dateFormatter.js

/**
 * Formata um objeto Date ou uma string de data para o formato universal 'YYYY-MM-DDTHH:mm:ss'.
 * Este formato é universalmente aceito pelo SQL Server e evita erros de conversão
 * causados por configurações regionais de data.
 *
 * @param {Date|string} dateSource O objeto Date ou a string de data a ser formatada.
 * @returns {string|null} A string de data formatada ou null se a entrada for inválida.
 */
function formatToSafeSQLDateTime(dateSource) {
  if (!dateSource) {
    return null;
  }

  const dateObj = new Date(dateSource);

  if (isNaN(dateObj.getTime())) {
    console.error("formatToSafeSQLDateTime: Entrada de data inválida:", dateSource);
    return null;
  }

  const year = dateObj.getFullYear();
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
  const day = dateObj.getDate().toString().padStart(2, '0');
  const hours = dateObj.getHours().toString().padStart(2, '0');
  const minutes = dateObj.getMinutes().toString().padStart(2, '0');
  const seconds = dateObj.getSeconds().toString().padStart(2, '0');

  // Retorna a data no formato ISO 8601 sem milissegundos e sem fuso horário
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

// Exporte a nova função
module.exports = { formatDateTimeForSQL: formatToSafeSQLDateTime };