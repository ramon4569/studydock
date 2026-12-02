const { InvalidAiOutput, validateSummary, validateQuiz } = require('../src/ai/validateJson');

const q = { question: '¿P?', options: ['a', 'b', 'c', 'd'], answer: 2 };

describe('validateSummary', () => {
  test('acepta { summary }', () => {
    expect(validateSummary('{"summary": " Hola "}')).toBe('Hola');
  });

  test('acepta JSON dentro de un bloque ```json', () => {
    expect(validateSummary('```json\n{"summary": "Hola"}\n```')).toBe('Hola');
  });

  test.each([['no es json'], ['{}'], ['{"summary": ""}'], ['{"summary": 5}']])(
    'rechaza %s',
    (raw) => {
      expect(() => validateSummary(raw)).toThrow(InvalidAiOutput);
    }
  );
});

describe('validateQuiz', () => {
  test('acepta { questions } y la lista directa', () => {
    expect(validateQuiz(JSON.stringify({ questions: [q] }))).toEqual([q]);
    expect(validateQuiz(JSON.stringify([q]))).toEqual([q]);
  });

  test.each([
    ['sin preguntas', { questions: [] }],
    ['sin texto', { questions: [{ ...q, question: '' }] }],
    ['pocas opciones', { questions: [{ ...q, options: ['a'] }] }],
    ['answer fuera de rango', { questions: [{ ...q, answer: 4 }] }],
    ['answer no entero', { questions: [{ ...q, answer: '2' }] }],
  ])('rechaza %s', (name, data) => {
    expect(() => validateQuiz(JSON.stringify(data))).toThrow(InvalidAiOutput);
  });

  test('exige el número de preguntas pedido', () => {
    const tres = JSON.stringify({ questions: [q, q, q] });
    expect(validateQuiz(tres, 3)).toHaveLength(3);
    expect(validateQuiz(tres, 2)).toHaveLength(2);
    expect(() => validateQuiz(tres, 5)).toThrow(InvalidAiOutput);
  });
});
