export interface FurnitureType {
  id: string;
  name: string;
  category: string;
  estimatedMinutes: number;
  basePrice?: number;
}

export const FURNITURE_CATEGORIES = {
  QUARTO: "Móveis de Quarto",
  SALA: "Móveis de Sala", 
  COZINHA: "Móveis de Cozinha",
  ESCRITORIO: "Móveis de Escritório",
  INFANTIL: "Móveis Infantis"
};

export const FURNITURE_TYPES: FurnitureType[] = [
  // Móveis de Quarto
  { id: "cama-solteiro", name: "Cama de Solteiro", category: FURNITURE_CATEGORIES.QUARTO, estimatedMinutes: 60 },
  { id: "cama-casal", name: "Cama de Casal", category: FURNITURE_CATEGORIES.QUARTO, estimatedMinutes: 75 },
  { id: "guarda-roupa-2p", name: "Guarda-roupa 2 Portas", category: FURNITURE_CATEGORIES.QUARTO, estimatedMinutes: 150 },
  { id: "guarda-roupa-3p", name: "Guarda-roupa 3+ Portas", category: FURNITURE_CATEGORIES.QUARTO, estimatedMinutes: 240 },
  { id: "comoda", name: "Cômoda", category: FURNITURE_CATEGORIES.QUARTO, estimatedMinutes: 75 },
  { id: "criado-mudo", name: "Criado-mudo", category: FURNITURE_CATEGORIES.QUARTO, estimatedMinutes: 37 },
  { id: "penteadeira", name: "Penteadeira", category: FURNITURE_CATEGORIES.QUARTO, estimatedMinutes: 90 },
  
  // Móveis de Sala
  { id: "rack-tv", name: "Rack/Painel TV", category: FURNITURE_CATEGORIES.SALA, estimatedMinutes: 90 },
  { id: "estante", name: "Estante/Biblioteca", category: FURNITURE_CATEGORIES.SALA, estimatedMinutes: 180 },
  { id: "mesa-centro", name: "Mesa de Centro", category: FURNITURE_CATEGORIES.SALA, estimatedMinutes: 45 },
  { id: "aparador", name: "Aparador", category: FURNITURE_CATEGORIES.SALA, estimatedMinutes: 90 },
  { id: "sofa-modular", name: "Sofá Modular", category: FURNITURE_CATEGORIES.SALA, estimatedMinutes: 120 },
  
  // Móveis de Cozinha
  { id: "balcao", name: "Balcão/Gabinete", category: FURNITURE_CATEGORIES.COZINHA, estimatedMinutes: 180 },
  { id: "armario-suspenso", name: "Armário Suspenso", category: FURNITURE_CATEGORIES.COZINHA, estimatedMinutes: 90 },
  { id: "mesa-cadeiras", name: "Mesa com Cadeiras", category: FURNITURE_CATEGORIES.COZINHA, estimatedMinutes: 90 },
  { id: "fruteira", name: "Fruteira/Carrinho", category: FURNITURE_CATEGORIES.COZINHA, estimatedMinutes: 52 },
  
  // Móveis de Escritório
  { id: "mesa-computador", name: "Mesa de Computador", category: FURNITURE_CATEGORIES.ESCRITORIO, estimatedMinutes: 75 },
  { id: "cadeira-giratoria", name: "Cadeira Giratória", category: FURNITURE_CATEGORIES.ESCRITORIO, estimatedMinutes: 37 },
  { id: "estante-livros", name: "Estante para Livros", category: FURNITURE_CATEGORIES.ESCRITORIO, estimatedMinutes: 135 },
  { id: "arquivo-gaveteiro", name: "Arquivo/Gaveteiro", category: FURNITURE_CATEGORIES.ESCRITORIO, estimatedMinutes: 90 },
  
  // Móveis Infantis
  { id: "berco", name: "Berço", category: FURNITURE_CATEGORIES.INFANTIL, estimatedMinutes: 120 },
  { id: "comoda-trocador", name: "Cômoda com Trocador", category: FURNITURE_CATEGORIES.INFANTIL, estimatedMinutes: 150 },
  { id: "mesa-estudos", name: "Mesa de Estudos", category: FURNITURE_CATEGORIES.INFANTIL, estimatedMinutes: 75 },
];

export function getFurnitureType(id: string): FurnitureType | undefined {
  return FURNITURE_TYPES.find(type => type.id === id);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) {
    return `${mins}min`;
  } else if (mins === 0) {
    return `${hours}h`;
  } else {
    return `${hours}h${mins}min`;
  }
}

export const DIFFICULTY_LEVELS = [
  { value: "facil", label: "Fácil", color: "green" },
  { value: "medio", label: "Médio", color: "yellow" },
  { value: "dificil", label: "Difícil", color: "red" },
];

export const PAYMENT_METHODS = [
  { value: "dinheiro", label: "Dinheiro" },
  { value: "pix", label: "PIX" },
  { value: "cartao", label: "Cartão" },
  { value: "transferencia", label: "Transferência" },
];

export const SERVICE_STATUS = [
  { value: "agendado", label: "Agendado", color: "blue" },
  { value: "concluido", label: "Concluído", color: "green" },
  { value: "cancelado", label: "Cancelado", color: "red" },
];
