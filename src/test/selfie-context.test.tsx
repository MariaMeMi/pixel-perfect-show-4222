// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { Route } from '@/routes/results';
import { loadEntries } from '@/lib/storage';

const navigate = vi.hoisted(() => vi.fn());
vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (options: unknown) => options, useNavigate: () => navigate, Link: () => null }));
vi.mock('@/lib/i18n', () => ({ useI18n: () => ({ lang: 'de', t: (key: string) => key }) }));
vi.mock('@/hooks/usePlus', () => ({ usePlus: () => ({ isPro: true, isPlus: true, loading: false }) }));
vi.mock('@/hooks/useUnlockAnalysis', () => ({ useUnlockAnalysis: () => ({ unlocking: false }) }));
vi.mock('@/lib/experiment', () => ({ hasProvidedEmail: () => true, track: vi.fn(), noteReferredCheckin: vi.fn() }));
vi.mock('@/components/EmailGate', () => ({ EmailGate: ({ onDone }: { onDone: () => void }) => <button onClick={onDone}>Continue</button> }));

const Page = (Route as unknown as { component: () => React.ReactNode }).component;
const analysis = { score: 25, irritation: 10, regions: { forehead: 0, nose: 0, leftCheek: 0, rightCheek: 0, chin: 0 }, summary: 'Visible redness', observations: [], contributors: [], tips: [] };

beforeEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); navigate.mockClear(); });

describe('Selfie context', () => {
  it('saves an edited comment and selected triggers with the selfie', async () => {
    sessionStorage.setItem('rosea.pending', JSON.stringify({ analysis, photo: 'data:image/jpeg;base64,test', date: new Date().toISOString(), comment: 'My skin after IPL', triggers: ['newSkincare'] }));
    render(<Page />);
    fireEvent.click(await screen.findByRole('button', { name: 'Continue' }));
    fireEvent.click(await screen.findByRole('button', { name: 'results.save' }));
    const input = screen.getByLabelText('checkin.comment');
    expect((input as HTMLTextAreaElement).value).toBe('My skin after IPL');
    expect(screen.getByRole('button', { name: 'trigger.newSkincare' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.change(input, { target: { value: '  My skin after Botox and new cosmetics  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'trigger.sun' }));
    fireEvent.click(screen.getByRole('button', { name: 'checkin.finish' }));
    expect(loadEntries()[0]).toMatchObject({ comment: 'My skin after Botox and new cosmetics', triggers: ['newSkincare', 'sun'], photo: 'data:image/jpeg;base64,test' });
    expect(navigate).toHaveBeenCalledWith({ to: '/progress' });
    expect(sessionStorage.getItem('rosea.pending')).toBeNull();
  });

  it('still saves an older selfie without any comment or trigger', async () => {
    sessionStorage.setItem('rosea.pending', JSON.stringify({ analysis, photo: 'data:image/jpeg;base64,test', date: new Date().toISOString() }));
    render(<Page />);
    fireEvent.click(await screen.findByRole('button', { name: 'Continue' }));
    fireEvent.click(await screen.findByRole('button', { name: 'results.save' }));
    fireEvent.click(screen.getByRole('button', { name: 'checkin.finish' }));
    expect(loadEntries()[0]).toMatchObject({ comment: '', triggers: [] });
  });
});
