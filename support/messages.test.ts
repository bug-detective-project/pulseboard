import { describe, expect, it } from 'vitest';
import { messages } from '../messages.ts';

describe('what the QA says when Gate 2 fails', () => {
  it('follows the type of the ticket, in both languages', () => {
    expect(messages.en.results.gate2Failed('fix')).toContain('the reported bug is still unresolved');
    expect(messages.en.results.gate2Failed('optimize')).toContain('the goal of the ticket is not reached yet');
    expect(messages.en.results.gate2Failed('build')).toContain('the ticket is not delivered yet');
    expect(messages.pt.results.gate2Failed('fix')).toContain('o bug reportado ainda não foi resolvido');
    expect(messages.pt.results.gate2Failed('optimize')).toContain('a meta do ticket ainda não foi atingida');
    expect(messages.pt.results.gate2Failed('build')).toContain('o ticket ainda não foi entregue');
  });

  it('for an optimize ticket, points at the failing check, a measure or a result, without claiming it is only a measure', () => {
    for (const lang of ['en', 'pt'] as const) {
      expect(messages[lang].results.gate2Failed('optimize')).not.toMatch(/no bug to find|Não há defeito/);
    }
    expect(messages.en.results.gate2Failed('optimize')).toContain('a measure on the wrong side of its target, or a result that is no longer right');
    expect(messages.pt.results.gate2Failed('optimize')).toContain('uma medida do lado errado do alvo, ou um resultado que deixou de estar certo');
  });

  it('says a type it does not know as a bug still unresolved', () => {
    expect(messages.en.results.gate2Failed(undefined)).toBe(messages.en.results.gate2Failed('fix'));
  });
});
