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

  it('says a type it does not know as a bug still unresolved', () => {
    expect(messages.en.results.gate2Failed(undefined)).toBe(messages.en.results.gate2Failed('fix'));
  });
});
