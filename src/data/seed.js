// Caronas de exemplo. As datas são recalculadas a cada abertura do app
// para que sempre existam caronas futuras na demonstração.
function dia(offset, hora, minuto = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hora, minuto, 0, 0);
  return d.toISOString();
}

export function caronasExemplo() {
  return [
    {
      id: 'seed-1', origem: 'Petrolina', destino: 'IF Sertão Zona Rural', saida: 'Praça do Bambuzinho',
      data: dia(1, 6, 40), vagas: 3, preco: 5, veiculo: 'carro', modelo: 'Fiat Mobi prata',
      motorista: { nome: 'Carla Mendes', telefone: '87999990001', nota: 4.9 }, obs: 'Saio pontualmente. Aceito Pix.',
    },
    {
      id: 'seed-2', origem: 'Petrolina', destino: 'Juazeiro', saida: 'River Shopping',
      data: dia(1, 18, 0), vagas: 2, preco: 4, veiculo: 'carro', modelo: 'VW Gol branco',
      motorista: { nome: 'Marcos Lima', telefone: '87999990002', nota: 4.7 }, obs: 'Passo pela ponte Presidente Dutra.',
    },
    {
      id: 'seed-3', origem: 'Juazeiro', destino: 'Petrolina', saida: 'Centro de Juazeiro',
      data: dia(2, 7, 15), vagas: 1, preco: 6, veiculo: 'moto', modelo: 'Honda CG 160 vermelha',
      motorista: { nome: 'Rafael Souza', telefone: '74999990003', nota: 4.8 }, obs: 'Levo capacete extra.',
    },
    {
      id: 'seed-4', origem: 'Petrolina', destino: 'Lagoa Grande', saida: 'Rodoviária de Petrolina',
      data: dia(2, 14, 30), vagas: 3, preco: 15, veiculo: 'carro', modelo: 'Chevrolet Onix cinza',
      motorista: { nome: 'Juliana Alves', telefone: '87999990004', nota: 5.0 }, obs: 'Ar-condicionado. Sem fumar.',
    },
    {
      id: 'seed-5', origem: 'IF Sertão Zona Rural', destino: 'Petrolina', saida: 'Portaria do campus',
      data: dia(1, 17, 30), vagas: 4, preco: 5, veiculo: 'carro', modelo: 'Renault Sandero azul',
      motorista: { nome: 'Pedro Henrique', telefone: '87999990005', nota: 4.6 }, obs: 'Deixo no Centro.',
    },
    {
      id: 'seed-6', origem: 'Petrolina', destino: 'Sobradinho', saida: 'UNIVASF — Campus Sede',
      data: dia(3, 8, 0), vagas: 2, preco: 20, veiculo: 'carro', modelo: 'Toyota Etios preto',
      motorista: { nome: 'Ana Beatriz', telefone: '74999990006', nota: 4.9 }, obs: '',
    },
  ];
}

export const PILOTOS = [
  { nome: 'João Batista', moto: 'Honda CG 160 Titan', cor: 'preta', placa: 'PGF-2A31', nota: 4.9, corridas: 1520 },
  { nome: 'Maria Clara', moto: 'Yamaha Factor 150', cor: 'azul', placa: 'PFX-7J12', nota: 4.8, corridas: 860 },
  { nome: 'Antônio Ferreira', moto: 'Honda Biz 125', cor: 'vermelha', placa: 'OYP-4C90', nota: 4.7, corridas: 2310 },
  { nome: 'Luana Rocha', moto: 'Honda Pop 110i', cor: 'branca', placa: 'QHE-1B55', nota: 5.0, corridas: 410 },
];
