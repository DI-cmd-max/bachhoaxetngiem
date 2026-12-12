'use client';
import SiteHeader from '@/components/site-header';
import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {prayerRooms, prayerStatuses, type AdminPrayer, type PrayerStatus} from '@/lib/prayers';

export default function PrayerAdmin({signedInModerator}: {signedInModerator: boolean}) {
  const [key, setKey] = useState(''), [ready, setReady] = useState(signedInModerator);
  const [status, setStatus] = useState<PrayerStatus>('pending'), [items, setItems] = useState<AdminPrayer[]>([]);
  const [error, setError] = useState(''), [loaded, setLoaded] = useState(false);
  const headers = useCallback((extra: Record<string, string> = {}) => ({...extra, ...(key ? {'x-admin-key': key} : {})}), [key]);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/cau-nguyen/quan-tri?trang-thai=' + status, {headers: headers(), cache: 'no-store'}), body = await response.json();
      if (!response.ok) { if (response.status === 403) setReady(signedInModerator); throw new Error(body.error || 'Chưa tải được.'); }
      setItems(body.prayers); setError('');
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Chưa tải được.'); }
    finally { setLoaded(true); }
  }, [status, headers, signedInModerator]);
  useEffect(() => { if (ready) load(); }, [ready, load]);

  async function review(id: string, next: PrayerStatus) {
    const response = await fetch('/api/cau-nguyen/quan-tri', {method: 'PATCH', headers: headers({'Content-Type': 'application/json'}), body: JSON.stringify({id, status: next})});
    if (response.ok) setItems(list => list.filter(item => item.id !== id));
    else setError((await response.json()).error || 'Chưa cập nhật được.');
  }
  function signIn(event: FormEvent) { event.preventDefault(); setKey(key.trim()); setLoaded(false); setReady(true); }

  return <>
    <SiteHeader/>
    <main id="main" className="wrap pr-admin">
      <h1>Duyệt lời nguyện</h1>
      {!ready ? <form onSubmit={signIn} className="pr-admin-login">
        <label htmlFor="pr-admin-key">Mã quản trị</label>
        <input id="pr-admin-key" type="password" value={key} onChange={event => setKey(event.target.value)} autoComplete="current-password"/>
        <button type="submit">Vào trang duyệt</button>
      </form> : <>
        <div className="pr-admin-tabs" role="tablist">{(Object.keys(prayerStatuses) as PrayerStatus[]).map(value => <button key={value} role="tab" aria-selected={status === value} onClick={() => { setLoaded(false); setStatus(value); }}>{prayerStatuses[value]}</button>)}</div>
        {error && <p className="pr-error" role="alert">{error}</p>}
        {!loaded ? <p>Đang tải…</p> : items.length === 0 ? <p>Không có lời nguyện nào ở mục này.</p> :
          <ul className="pr-admin-list">{items.map(item => <li key={item.id}>
            <div><span className="pr-admin-room">{prayerRooms[item.room].short}</span> · {new Date(item.createdAt).toLocaleString('vi-VN')} · {item.name || 'Ẩn danh'}</div>
            <p>{item.message}</p>
            <div className="pr-admin-actions">
              {item.status !== 'approved' && <button onClick={() => review(item.id, 'approved')}>Cho hiện</button>}
              {item.status !== 'rejected' && <button className="is-muted" onClick={() => review(item.id, 'rejected')}>Ẩn</button>}
            </div>
          </li>)}</ul>}
      </>}
    </main>
  </>;
}
