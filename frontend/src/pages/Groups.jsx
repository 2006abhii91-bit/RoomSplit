import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GroupModal } from '../components/Modals';
import { GroupCard } from '../components/Lists';
import { EmptyState } from '../components/ui';

export default function Groups() {
  const { groups } = useApp();
  const [modal, setModal] = useState(null);
  return (<>
    <div className="flex flex-wrap justify-between gap-2"><h1 className="text-2xl font-bold">My groups</h1>
      <div className="flex gap-2"><button className="btn" onClick={() => setModal('create')}>Create group</button><button className="btn btn-alt" onClick={() => setModal('join')}>Join group</button></div></div>
    {groups.length ? <div className="grid gap-4 sm:grid-cols-2">{groups.map((g) => <GroupCard key={g._id} group={g} />)}</div> : <EmptyState>Create a group, or join one with a roommate’s code.</EmptyState>}
    {modal && <GroupModal kind={modal} onClose={() => setModal(null)} />}
  </>);
}
