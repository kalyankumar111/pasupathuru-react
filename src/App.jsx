import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw, Download, Users, UserRound, UserRoundCheck, ChevronLeft, ChevronRight, MapPin, FileText } from 'lucide-react';
import voters from './data/voters.json';
import metadata from './data/metadata.json';

const PAGE_SIZE = 25;
const initialFilters = { query: '', ward: 'all', gender: 'all', minAge: '', maxAge: '', house: '' };
const fmt = n => new Intl.NumberFormat('en-IN').format(n);

export default function App() {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('serial-asc');
  const update = (key, value) => { setFilters(old => ({ ...old, [key]: value })); setPage(1); };
  const filtered = useMemo(() => {
    const q = filters.query.trim().toLocaleLowerCase();
    const result = voters.filter(v => {
      const matchesQuery = !q || [v.name, v.sourceNameTelugu, v.voterId, v.houseNumber, v.relativeName, String(v.serialNumber)].some(x => String(x || '').toLocaleLowerCase().includes(q));
      const matchesWard = filters.ward === 'all' || v.wardNumber === Number(filters.ward);
      const matchesGender = filters.gender === 'all' || v.gender === filters.gender;
      const matchesMin = filters.minAge === '' || v.age >= Number(filters.minAge);
      const matchesMax = filters.maxAge === '' || v.age <= Number(filters.maxAge);
      const matchesHouse = !filters.house.trim() || v.houseNumber.toLowerCase().includes(filters.house.trim().toLowerCase());
      return matchesQuery && matchesWard && matchesGender && matchesMin && matchesMax && matchesHouse;
    });
    return result.sort((a,b) => sort === 'age-asc' ? a.age-b.age || a.serialNumber-b.serialNumber : sort === 'age-desc' ? b.age-a.age || a.serialNumber-b.serialNumber : sort === 'name-asc' ? a.name.localeCompare(b.name) : a.serialNumber-b.serialNumber);
  }, [filters, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const reset = () => { setFilters(initialFilters); setSort('serial-asc'); setPage(1); };
  const downloadJson = () => {
    const blob = new Blob([JSON.stringify({ metadata, voters: filtered }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'pasupathuru-voters-filtered.json'; a.click(); URL.revokeObjectURL(url);
  };
  const downloadCsv = () => {
    const cols = ['serialNumber','wardNumber','name','relationship','relativeName','age','gender','houseNumber','voterId','assemblyRollReference'];
    const quote = x => `"${String(x ?? '').replaceAll('"','""')}"`;
    const csv = [cols.join(','), ...filtered.map(v => cols.map(k => quote(v[k])).join(','))].join('\n');
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'pasupathuru-voters-filtered.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return <main className="app-shell">
    <header className="topbar"><div className="brand-mark"><FileText size={21}/></div><div><div className="brand-title">Voter Directory</div><div className="brand-sub">PASUPATHURU GRAM PANCHAYAT · 2026</div></div><span className="source-pill">English data</span></header>
    <section className="hero"><div className="eyebrow">ANDHRA PRADESH · CHITTOOR DISTRICT</div><h1>Pasupathuru Voter Directory</h1><p>Search and filter the 2026 Gram Panchayat electoral roll.</p><div className="location-line"><MapPin size={15}/> Gangavaram Mandal <span>·</span> Palamaneru Assembly Constituency</div></section>
    <section className="stats-grid">
      <Stat icon={<Users/>} label="Total voters" value={metadata.recordCount}/><Stat icon={<UserRound/>} label="Male" value={metadata.genderCounts.Male}/><Stat icon={<UserRoundCheck/>} label="Female" value={metadata.genderCounts.Female}/><Stat icon={<MapPin/>} label="Wards" value={10}/>
    </section>
    <section className="panel filter-panel">
      <div className="panel-heading"><div><div className="section-title"><SlidersHorizontal size={17}/> Find voters</div><div className="muted">Combine filters to narrow the list</div></div><button className="button button-quiet" onClick={reset}><RotateCcw size={15}/> Reset</button></div>
      <div className="filter-grid">
        <label className="field search-field"><span>Search</span><div className="input-wrap"><Search size={17}/><input value={filters.query} onChange={e=>update('query',e.target.value)} placeholder="Name, voter ID, serial number..."/></div></label>
        <label className="field"><span>Ward</span><select value={filters.ward} onChange={e=>update('ward',e.target.value)}><option value="all">All wards</option>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>Ward {i+1} · {metadata.wardCounts[String(i+1)]} voters</option>)}</select></label>
        <label className="field"><span>Gender</span><select value={filters.gender} onChange={e=>update('gender',e.target.value)}><option value="all">All genders</option><option value="Male">Male</option><option value="Female">Female</option></select></label>
        <label className="field"><span>House number</span><input value={filters.house} onChange={e=>update('house',e.target.value)} placeholder="e.g. 1-1"/></label>
        <label className="field"><span>Minimum age</span><input type="number" min="0" max="120" value={filters.minAge} onChange={e=>update('minAge',e.target.value)} placeholder="Any"/></label>
        <label className="field"><span>Maximum age</span><input type="number" min="0" max="120" value={filters.maxAge} onChange={e=>update('maxAge',e.target.value)} placeholder="Any"/></label>
      </div>
      <div className="filter-footer"><span className="result-count"><strong>{fmt(filtered.length)}</strong> matching voters</span><div className="export-actions"><button className="button button-outline" onClick={downloadCsv}><Download size={15}/> Export CSV</button><button className="button button-primary" onClick={downloadJson}><Download size={15}/> Export JSON</button></div></div>
    </section>
    <section className="panel results-panel">
      <div className="results-heading"><div><div className="section-title">Voter records</div><div className="muted">Showing {filtered.length ? (safePage-1)*PAGE_SIZE+1 : 0}–{Math.min(safePage*PAGE_SIZE,filtered.length)} of {fmt(filtered.length)}</div></div><label className="sort-control"><span>Sort by</span><select value={sort} onChange={e=>{setSort(e.target.value);setPage(1)}}><option value="serial-asc">Serial number</option><option value="name-asc">Name A–Z</option><option value="age-asc">Age: low to high</option><option value="age-desc">Age: high to low</option></select></label></div>
      <div className="table-scroll"><table><thead><tr><th>Serial</th><th>Voter name</th><th>Ward</th><th>Age</th><th>Gender</th><th>House no.</th><th>Voter ID</th></tr></thead><tbody>
        {pageRows.map(v=><tr key={v.serialNumber}><td className="serial">{v.serialNumber}</td><td><div className="person-name">{v.name}</div><div className="telugu-name">{v.sourceNameTelugu}</div>{v.relativeName && <div className="relative">{v.relationship === 'husband' ? 'Spouse' : v.relationship === 'mother' ? 'Mother' : 'Father'}: {v.relativeName}</div>}</td><td><span className="ward-chip">{v.wardNumber}</span></td><td>{v.age}</td><td><span className={`gender ${v.gender.toLowerCase()}`}>{v.gender}</span></td><td>{v.houseNumber}</td><td className="voter-id">{v.voterId}</td></tr>)}
        {!pageRows.length && <tr><td colSpan="7" className="empty">No voters match these filters. Try changing your search.</td></tr>}
      </tbody></table></div>
      <div className="pagination"><span>Page {safePage} of {pageCount}</span><div><button className="page-button" disabled={safePage===1} onClick={()=>setPage(p=>Math.max(1,p-1))}><ChevronLeft size={17}/> Previous</button><button className="page-button" disabled={safePage===pageCount} onClick={()=>setPage(p=>Math.min(pageCount,p+1))}>Next <ChevronRight size={17}/></button></div></div>
    </section>
    <footer className="footer"><div><strong>Source:</strong> Pasupathuru Gram Panchayat Electoral Roll 2026</div><div>Published 15 Apr 2026 · Age calculated as of 01 Jan 2026</div><p>Names are transliterated from Telugu. Original Telugu spellings are included in the JSON and shown beneath each name for verification. Confirm details against the official source before relying on them.</p></footer>
  </main>;
}
function Stat({icon,label,value}) { return <div className="stat-card"><div className="stat-icon">{icon}</div><div><div className="stat-value">{fmt(value)}</div><div className="stat-label">{label}</div></div></div>; }
