// Simula o ServiçoGoogleCalendar do Diagrama de Classes.
// Em produção, substitua os métodos por chamadas reais à API do Google.

export class GoogleCalendarMockService {
  // Simula 85% de sucesso na criação
  async criarEvento(evento: { titulo: string; dataHoraInicio: Date; local: string }): Promise<{ id: string }> {
    if (Math.random() < 0.15) {
      throw new Error("Falha de comunicação com o Google Calendar (simulada).");
    }
    return { id: `gcal-${Date.now()}-${Math.random().toString(36).substring(7)}` };
  }

  // Simula 90% de sucesso na remoção
  async removerEvento(idGoogle: string): Promise<boolean> {
    if (Math.random() < 0.1) {
      throw new Error("Falha ao remover evento no Google Calendar (simulada).");
    }
    return true;
  }

  // Simula 90% de sucesso na sincronização (retry)
  async sincronizar(evento: { titulo: string; dataHoraInicio: Date; local: string }): Promise<{ id: string }> {
    if (Math.random() < 0.1) {
      throw new Error("Falha de comunicação com o Google Calendar (simulada).");
    }
    return { id: `gcal-${Date.now()}-${Math.random().toString(36).substring(7)}` };
  }
}
