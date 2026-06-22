import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, TrendingUp, TrendingDown, LogOut, BarChart3, Users, Trash2, ArrowLeft } from 'lucide-react';
import { supabase } from './supabaseClient.js';

const ASSOCIES = ['Toi (Admin)', 'Marc', 'Sophie', 'Julien', 'Léa'];
const ADMIN_NAME = 'Toi (Admin)';

function formatMoney(n) {
  const sign = n < 0 ? '-' : '';
  return sign + '$' + Math.abs(n).toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function computeStats(trades) {
  if (trades.length === 0) {
    return { count: 0, winRate: 0, totalPnl: 0, avgPnl: 0, wins: 0, losses: 0, bestTrade: 0, worstTrade: 0 };
  }
  const wins = trades.filter(t => t.pnl > 0).length;
  const losses = trades.filter(t => t.pnl < 0).length;
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
  const pnls = trades.map(t => t.pnl);
  return {
    count: trades.length,
    winRate: Math.round((wins / trades.length) * 100),
    totalPnl,
    avgPnl: totalPnl / trades.length,
    wins,
    losses,
    bestTrade: Math.max(...pnls),
    worstTrade: Math.min(...pnls),
  };
}

function ProfileSelect({ onSelect }) {
  return (
    <div style={{ maxWidth: 420, margin: '60px auto', padding: '0 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, color: '#1a1a1a' }}>Journal de trading</h1>
        <p style={{ color: '#666', marginTop: 8, fontSize: 15 }}>Sélectionne ton nom pour continuer</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {ASSOCIES.map(name => (
          <button
            key={name}
            onClick={() => onSelect(name)}
            style={{
              padding: '14px 18px',
              borderRadius: 10,
              border: name === ADMIN_NAME ? '2px solid #2563eb' : '1px solid #e2e2e2',
              background: '#fff',
              fontSize: 16,
              fontWeight: 500,
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              color: '#1a1a1a',
            }}
          >
            {name === ADMIN_NAME ? <BarChart3 size={18} color="#2563eb" /> : <Users size={18} color="#999" />}
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function TradeForm({ onAdd, onCancel, saving }) {
  const [asset, setAsset] = useState('');
  const [direction, setDirection] = useState('long');
  const [entry, setEntry] = useState('');
  const [exit, setExit] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [pnl, setPnl] = useState('');

  const valid = asset.trim() && entry && exit && pnl !== '';

  const submit = () => {
    if (!valid) return;
    onAdd({
      asset: asset.trim().toUpperCase(),
      direction,
      entry: parseFloat(entry),
      exit: parseFloat(exit),
      pnl: parseFloat(pnl),
      date,
    });
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 15,
    boxSizing: 'border-box',
  };
  const labelStyle = { fontSize: 13, color: '#666', marginBottom: 4, display: 'block', fontWeight: 500 };

  return (
    <div style={{ background: '#fff', border: '1px solid #e2e2e2', borderRadius: 12, padding: 20, marginBottom: 20 }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600 }}>Nouveau trade</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <div>
          <label style={labelStyle}>Actif (ex: BTC, AAPL)</label>
          <input style={inputStyle} value={asset} onChange={e => setAsset(e.target.value)} placeholder="BTC/USD" />
        </div>
        <div>
          <label style={labelStyle}>Direction</label>
          <select style={inputStyle} value={direction} onChange={e => setDirection(e.target.value)}>
            <option value="long">Long (achat)</option>
            <option value="short">Short (vente)</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <div>
          <label style={labelStyle}>Prix d'entrée</label>
          <input style={inputStyle} type="number" value={entry} onChange={e => setEntry(e.target.value)} placeholder="0.00" />
        </div>
        <div>
          <label style={labelStyle}>Prix de sortie</label>
          <input style={inputStyle} type="number" value={exit} onChange={e => setExit(e.target.value)} placeholder="0.00" />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div>
          <label style={labelStyle}>Profit / perte ($)</label>
          <input style={inputStyle} type="number" value={pnl} onChange={e => setPnl(e.target.value)} placeholder="ex: 150 ou -75" />
        </div>
        <div>
          <label style={labelStyle}>Date</label>
          <input style={inputStyle} type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={submit}
          disabled={!valid || saving}
          style={{
            flex: 1,
            padding: '11px',
            borderRadius: 8,
            border: 'none',
            background: valid && !saving ? '#2563eb' : '#ccc',
            color: '#fff',
            fontWeight: 500,
            fontSize: 15,
            cursor: valid && !saving ? 'pointer' : 'not-allowed',
          }}
        >
          {saving ? 'Enregistrement...' : 'Enregistrer le trade'}
        </button>
        <button
          onClick={onCancel}
          style={{
            padding: '11px 16px',
            borderRadius: 8,
            border: '1px solid #ddd',
            background: '#fff',
            fontWeight: 500,
            fontSize: 15,
            cursor: 'pointer',
          }}
        >
          Annuler
        </button>
      </div>
    </div>
  );
}

function StatsRow({ stats }) {
  const items = [
    { label: 'Trades', value: stats.count },
    { label: 'Win rate', value: stats.count ? stats.winRate + '%' : '—' },
    { label: 'P&L total', value: formatMoney(stats.totalPnl), color: stats.totalPnl >= 0 ? '#16a34a' : '#dc2626' },
    { label: 'P&L moyen', value: stats.count ? formatMoney(stats.avgPnl) : '—', color: stats.avgPnl >= 0 ? '#16a34a' : '#dc2626' },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
      {items.map(it => (
        <div key={it.label} style={{ background: '#f7f7f5', borderRadius: 10, padding: '12px 14px' }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>{it.label}</div>
          <div style={{ fontSize: 19, fontWeight: 600, color: it.color || '#1a1a1a' }}>{it.value}</div>
        </div>
      ))}
    </div>
  );
}

function TradeList({ trades, onDelete }) {
  if (trades.length === 0) {
    return (
      <div style={{ textAlign: 'center', color: '#999', padding: '40px 0', fontSize: 14 }}>
        Aucun trade enregistré pour l'instant.
      </div>
    );
  }
  const sorted = [...trades].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {sorted.map(t => (
        <div
          key={t.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 14px',
            border: '1px solid #eee',
            borderRadius: 10,
            background: '#fff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: t.pnl >= 0 ? '#dcfce7' : '#fee2e2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {t.pnl >= 0 ? <TrendingUp size={16} color="#16a34a" /> : <TrendingDown size={16} color="#dc2626" />}
            </div>
            <div>
              <div style={{ fontWeight: 500, fontSize: 15 }}>
                {t.asset} <span style={{ color: '#999', fontWeight: 400, fontSize: 13 }}>· {t.direction === 'long' ? 'Long' : 'Short'}</span>
              </div>
              <div style={{ fontSize: 12, color: '#999' }}>
                {t.date} · entrée {t.entry} → sortie {t.exit}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: t.pnl >= 0 ? '#16a34a' : '#dc2626' }}>
              {formatMoney(t.pnl)}
            </div>
            {onDelete && (
              <button
                onClick={() => onDelete(t.id)}
                style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#bbb', padding: 4 }}
                aria-label="Supprimer"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function PersonalJournal({ user, trades, onAdd, onDelete, onLogout, saving }) {
  const [showForm, setShowForm] = useState(false);
  const myTrades = trades.filter(t => t.owner === user);
  const stats = useMemo(() => computeStats(myTrades), [myTrades]);

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 13, color: '#999' }}>Journal de</div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{user}</h2>
        </div>
        <button
          onClick={onLogout}
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#888', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}
        >
          <LogOut size={15} /> Changer
        </button>
      </div>

      <StatsRow stats={stats} />

      {showForm ? (
        <TradeForm
          saving={saving}
          onAdd={trade => {
            onAdd({ ...trade, owner: user });
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <button
          onClick={() => setShowForm(true)}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 10,
            border: '1px dashed #ccc',
            background: '#fafafa',
            color: '#555',
            fontWeight: 500,
            fontSize: 15,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 20,
          }}
        >
          <Plus size={17} /> Ajouter un trade
        </button>
      )}

      <h3 style={{ fontSize: 15, fontWeight: 600, color: '#555', margin: '4px 0 12px' }}>Historique</h3>
      <TradeList trades={myTrades} onDelete={id => onDelete(id)} />
    </div>
  );
}

function AdminDashboard({ trades, onLogout, onDelete }) {
  const [selectedPerson, setSelectedPerson] = useState(null);
  const people = ASSOCIES;

  const perPersonStats = useMemo(() => {
    return people.map(name => {
      const t = trades.filter(tr => tr.owner === name);
      return { name, ...computeStats(t), trades: t };
    });
  }, [trades, people]);

  const globalStats = useMemo(() => computeStats(trades), [trades]);

  if (selectedPerson) {
    const person = perPersonStats.find(p => p.name === selectedPerson);
    return (
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px 60px' }}>
        <button
          onClick={() => setSelectedPerson(null)}
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#888', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 16, padding: 0 }}
        >
          <ArrowLeft size={15} /> Retour au tableau de bord
        </button>
        <h2 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 600 }}>Journal de {person.name}</h2>
        <StatsRow stats={person} />
        <h3 style={{ fontSize: 15, fontWeight: 600, color: '#555', margin: '4px 0 12px' }}>Historique</h3>
        <TradeList trades={person.trades} onDelete={id => onDelete(id)} />
      </div>
    );
  }

  const maxAbsPnl = Math.max(1, ...perPersonStats.map(p => Math.abs(p.totalPnl)));

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 20px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 13, color: '#999' }}>Vue d'ensemble</div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Tableau de bord admin</h2>
        </div>
        <button
          onClick={onLogout}
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#888', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}
        >
          <LogOut size={15} /> Changer
        </button>
      </div>

      <StatsRow stats={globalStats} />

      <h3 style={{ fontSize: 15, fontWeight: 600, color: '#555', margin: '4px 0 12px' }}>Performance par associé</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {perPersonStats.map(p => (
          <button
            key={p.name}
            onClick={() => setSelectedPerson(p.name)}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: 12,
              padding: '14px 16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>{p.name}</span>
              <span style={{ fontWeight: 600, fontSize: 16, color: p.totalPnl >= 0 ? '#16a34a' : '#dc2626' }}>
                {formatMoney(p.totalPnl)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#888', marginBottom: 8 }}>
              <span>{p.count} trades</span>
              <span>{p.count ? p.winRate + '% win rate' : '—'}</span>
            </div>
            <div style={{ height: 6, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${(Math.abs(p.totalPnl) / maxAbsPnl) * 100}%`,
                  background: p.totalPnl >= 0 ? '#16a34a' : '#dc2626',
                  borderRadius: 4,
                }}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const fetchTrades = useCallback(async () => {
    const { data, error } = await supabase.from('trades').select('*').order('date', { ascending: false });
    if (error) {
      setError(error.message);
    } else {
      setTrades(data);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTrades();

    const channel = supabase
      .channel('trades-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trades' }, () => {
        fetchTrades();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTrades]);

  const addTrade = async trade => {
    setSaving(true);
    const { error } = await supabase.from('trades').insert([trade]);
    if (error) setError(error.message);
    setSaving(false);
    fetchTrades();
  };

  const deleteTrade = async id => {
    const { error } = await supabase.from('trades').delete().eq('id', id);
    if (error) setError(error.message);
    fetchTrades();
  };

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', background: '#fcfcfb', minHeight: '100vh' }}>
      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 16px', fontSize: 13, textAlign: 'center' }}>
          Erreur de connexion : {error}
        </div>
      )}
      {loading && (
        <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>Chargement...</div>
      )}
      {!loading && !user && <ProfileSelect onSelect={setUser} />}
      {!loading && user && user === ADMIN_NAME && (
        <AdminDashboard trades={trades} onLogout={() => setUser(null)} onDelete={deleteTrade} />
      )}
      {!loading && user && user !== ADMIN_NAME && (
        <PersonalJournal user={user} trades={trades} onAdd={addTrade} onDelete={deleteTrade} onLogout={() => setUser(null)} saving={saving} />
      )}
    </div>
  );
}
