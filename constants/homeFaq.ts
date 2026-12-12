import type { Language } from '../types';

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQ_ITEMS: Record<Language, HomeFaqItem[]> = {
  en: [
    {
      question: 'How does Medigap Plan G or Plan N protect you?',
      answer:
        'Original Medicare pays 80% of approved medical visits, leaving a 20% share with no yearly limit. Medigap Plan G or Plan N steps in to pay those remaining bills. You keep freedom to visit any doctor nationwide who takes Medicare.',
    },
    {
      question: 'Who qualifies for Final Expense protection?',
      answer:
        'Final expense policies offer $5,000 to $35,000 in whole life protection for funeral, cremation, and final bills. Most applicants answer simple health questions with no medical exam. Guaranteed options remain available for chronic health histories.',
    },
    {
      question: 'How does an IUL policy build retirement value?',
      answer:
        'An Indexed Universal Life policy pairs lifelong protection with cash accumulation linked to a market index. A contractual 0% floor on the index-crediting component limits negative index credits (internal policy charges and COI still apply). Policy loans under IRS Code 7702 require keeping the contract properly funded.',
    },
    {
      question: 'Why work with an independent licensed broker?',
      answer:
        'A captive agent can only show one company. As an independent advisor, Andres Bozo compares rates across multiple Florida-licensed carriers to match your doctors, prescriptions, and budget with no consulting fee (insurers compensate the broker directly upon enrollment).',
    },
  ],
  es: [
    {
      question: '¿Cómo ayuda Medigap Plan G o Plan N?',
      answer:
        'Medicare Original cubre el 80% de las visitas médicas. Usted paga el 20% restante sin límite anual. Un suplemento Medigap cubre ese 20% y los copagos hospitalarios. Puede visitar a cualquier médico del país que acepte Medicare.',
    },
    {
      question: '¿Quién califica para Gastos Finales?',
      answer:
        'Las pólizas de gastos finales ofrecen montos de $5,000 a $35,000 para cubrir funeral, cremación o deudas médicas. La mayoría solo pide preguntas simples de salud, sin exámenes de sangre. También existen planes garantizados si tuvo condiciones previas.',
    },
    {
      question: '¿Cómo funciona una póliza IUL para retiro?',
      answer:
        'Una póliza IUL brinda protección de vida y acumulación vinculada a un índice bursátil que puede contar con un piso contractual del 0% en la acreditación indexada (los cargos internos de la póliza y el costo del seguro COI siguen aplicando). Los préstamos bajo la regla IRS 7702 requieren mantener la póliza activa.',
    },
    {
      question: '¿Por qué trabajar con un corredor independiente?',
      answer:
        'Un agente exclusivo solo vende una marca. Como corredor independiente, Andrés Bozo compara opciones entre múltiples aseguradoras licenciadas en Florida para ajustar el plan a sus médicos, medicinas y presupuesto, sin honorarios adicionales (la aseguradora compensa al corredor tras la emisión).',
    },
  ],
};
