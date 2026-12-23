import { FormEvent, useMemo, useState } from 'react';
import { BedDouble, Plus, UserMinus, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getHostelOccupancySummary } from '../../services/hostelService';
import { FLOORS } from '../../constants/categories';
import { ComplaintStatGrid } from '../../components/ComplaintStatGrid';
import { ConfirmDialog } from '../../components/ConfirmDialog';

interface HostelStructurePanelProps {
  hostelType: 'boys' | 'girls';
}

export function HostelStructurePanel({ hostelType }: HostelStructurePanelProps) {
  const { hostels, users, renameHostel, createBlock, createRoom, setRoomCapacity, assignRoom, unassignRoom } =
    useApp();

  const hostel = hostels.find((h) => h.type === hostelType);
  const eligibleStudents = useMemo(
    () => users.filter((u) => u.role === 'student' && u.hostelType === hostelType && u.isActive),
    [users, hostelType]
  );

  const [editingName, setEditingName] = useState(hostel?.name ?? '');
  const [newBlockName, setNewBlockName] = useState('');
  const [newBlockFloors, setNewBlockFloors] = useState<string[]>([FLOORS[0], FLOORS[1]]);

  const [selectedBlockId, setSelectedBlockId] = useState(hostel?.blocks[0]?.id ?? '');
  const [newRoomNo, setNewRoomNo] = useState('');
  const [newRoomFloor, setNewRoomFloor] = useState(FLOORS[0]);
  const [newRoomCap, setNewRoomCap] = useState(3);

  const [assignState, setAssignState] = useState<Record<string, string>>({});
  const [capacityDraft, setCapacityDraft] = useState<Record<string, number>>({});
  const [error, setError] = useState('');
  const [pendingRemoval, setPendingRemoval] = useState<{
    blockId: string;
    roomId: string;
    studentId: string;
    studentName: string;
    roomNumber: string;
  } | null>(null);

  if (!hostel) {
    return (
      <div className="p-8 bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg text-sm text-[#0B1F3D]/70">
        Hostel configuration not available.
      </div>
    );
  }

  const summary = getHostelOccupancySummary(hostel);
  const activeBlock = hostel.blocks.find((b) => b.id === selectedBlockId) ?? hostel.blocks[0];

  const handleRenameHostel = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const res = renameHostel(hostelType, editingName);
    if (!res.ok) setError(res.error);
  };

  const toggleFloor = (f: string) => {
    setNewBlockFloors((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const handleCreateBlock = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const res = createBlock(hostelType, newBlockName, newBlockFloors);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNewBlockName('');
    const created = res.hostel.blocks[res.hostel.blocks.length - 1];
    if (created) setSelectedBlockId(created.id);
  };

  const handleCreateRoom = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!activeBlock) {
      setError('Create a block before adding rooms.');
      return;
    }
    const res = createRoom(hostelType, activeBlock.id, newRoomNo, newRoomFloor, Number(newRoomCap));
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNewRoomNo('');
  };

  const handleAssignStudent = async (blockId: string, roomId: string) => {
    setError('');
    const studentId = assignState[roomId];
    if (!studentId) {
      setError('Select a student before clicking Assign.');
      return;
    }
    const res = await assignRoom(hostelType, blockId, roomId, studentId);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setAssignState((prev) => ({ ...prev, [roomId]: '' }));
  };

  const handleCapacitySave = (blockId: string, roomId: string, currentCap: number) => {
    setError('');
    const next = capacityDraft[roomId] ?? currentCap;
    const res = setRoomCapacity(hostelType, blockId, roomId, Number(next));
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">
          {hostel.name} — Structure &amp; Room Allocation
        </h2>
        <p className="mt-1 text-sm text-[#0B1F3D]/68">
          Manage blocks, floors, rooms, bed capacities, and resident allocations strictly for the{' '}
          {hostelType === 'boys' ? "Boys'" : "Girls'"} Hostel.
        </p>
      </div>

      <ComplaintStatGrid
        cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        items={[
          { label: 'Blocks', value: summary.totalBlocks, accent: 'navy' },
          { label: 'Rooms', value: summary.totalRooms, accent: 'slate' },
          { label: 'Total Beds', value: summary.totalCapacity, accent: 'navy' },
          { label: 'Occupied Beds', value: summary.occupiedBeds, accent: 'gold' },
          { label: 'Available Beds', value: summary.availableBeds, accent: 'green' },
        ]}
      />

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-md bg-[#741B35]/8 border border-[#741B35]/25 text-xs text-[#561226]"
        >
          {error}
        </div>
      )}

      {/* Hostel Name & Add Block Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleRenameHostel}
          className="lg:col-span-5 bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5 space-y-3"
        >
          <h3 className="text-sm font-semibold text-[#0B1F3D]">Hostel Identity</h3>
          <div>
            <label htmlFor={`hn-${hostelType}`} className="block text-xs text-[#0B1F3D]/65 mb-1">
              Hostel Name
            </label>
            <input
              id={`hn-${hostelType}`}
              type="text"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
            />
          </div>
          <p className="text-xs text-[#0B1F3D]/60">
            Type: {hostelType === 'boys' ? 'Boys Hostel' : 'Girls Hostel'} · Warden:{' '}
            <span className="font-mono">{hostel.wardenUsername || 'Unassigned'}</span>
          </p>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D]"
          >
            Save Name
          </button>
        </form>

        <form
          onSubmit={handleCreateBlock}
          className="lg:col-span-7 bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5 space-y-3"
        >
          <h3 className="text-sm font-semibold text-[#0B1F3D]">Add New Block</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newBlockName}
              onChange={(e) => setNewBlockName(e.target.value)}
              placeholder="e.g., Amaravathi Block"
              className="flex-1 h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#741B35] text-[#FFFDF5] text-xs font-semibold hover:bg-[#561226] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Block
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {FLOORS.map((f) => (
              <label
                key={f}
                className="inline-flex items-center gap-1.5 text-xs text-[#0B1F3D]/80 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={newBlockFloors.includes(f)}
                  onChange={() => toggleFloor(f)}
                  className="accent-[#102C54]"
                />
                <span>{f}</span>
              </label>
            ))}
          </div>
        </form>
      </div>

      {/* Block Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#102C54]/12 pb-3">
        {hostel.blocks.map((block) => {
          const isActive = activeBlock?.id === block.id;
          return (
            <button
              key={block.id}
              type="button"
              onClick={() => setSelectedBlockId(block.id)}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#102C54] text-[#FFFDF5]'
                  : 'bg-[#F5F1E3] text-[#102C54] hover:bg-[#E8CA82]/45'
              }`}
            >
              {block.name} ({block.rooms.length} rooms)
            </button>
          );
        })}
      </div>

      {activeBlock && (
        <div className="space-y-5">
          {/* Add Room Form */}
          <form
            onSubmit={handleCreateRoom}
            className="flex flex-wrap items-end gap-3 bg-[#F5F1E3]/60 border border-[#102C54]/10 rounded-lg p-4"
          >
            <div>
              <label className="block text-[11px] font-semibold text-[#102C54] mb-1">
                Room Number
              </label>
              <input
                type="text"
                value={newRoomNo}
                onChange={(e) => setNewRoomNo(e.target.value)}
                placeholder="e.g., B-205"
                className="w-28 h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#102C54] mb-1">Floor</label>
              <select
                value={newRoomFloor}
                onChange={(e) => setNewRoomFloor(e.target.value)}
                className="h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
              >
                {(activeBlock.floors.length ? activeBlock.floors : FLOORS).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#102C54] mb-1">
                Bed Capacity
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={newRoomCap}
                onChange={(e) => setNewRoomCap(Number(e.target.value))}
                className="w-24 h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs font-mono tabular-nums text-[#0B1F3D]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] whitespace-nowrap"
            >
              <BedDouble className="h-3.5 w-3.5" />
              Add Room to {activeBlock.name}
            </button>
          </form>

          {/* Rooms Table */}
          <div className="overflow-x-auto bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#102C54]/12 bg-[#F5F1E3]/65 text-[11px] uppercase tracking-[0.06em] font-semibold text-[#102C54]">
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4">Floor</th>
                  <th className="py-3 px-4">Capacity</th>
                  <th className="py-3 px-4">Occupancy</th>
                  <th className="py-3 px-4">Assigned Students</th>
                  <th className="py-3 px-4">Assign Resident</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10 text-xs">
                {activeBlock.rooms.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-4 text-center text-[#0B1F3D]/60">
                      No rooms configured in {activeBlock.name} yet.
                    </td>
                  </tr>
                ) : (
                  activeBlock.rooms.map((room) => {
                    const occupied = room.occupiedStudentIds.length;
                    const available = Math.max(0, room.capacity - occupied);
                    const isFull = available === 0;
                    const draftCap = capacityDraft[room.id] ?? room.capacity;

                    return (
                      <tr key={room.id} className="align-top">
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#102C54] whitespace-nowrap">
                          {room.roomNumber}
                        </td>
                        <td className="py-3.5 px-4 text-[#0B1F3D]/80 whitespace-nowrap">
                          {room.floor}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="number"
                              min={Math.max(1, occupied)}
                              max={8}
                              value={draftCap}
                              onChange={(e) =>
                                setCapacityDraft((prev) => ({
                                  ...prev,
                                  [room.id]: Number(e.target.value),
                                }))
                              }
                              aria-label={`Capacity for room ${room.roomNumber}`}
                              className="w-16 h-8 px-2 rounded border border-[#102C54]/20 font-mono tabular-nums text-xs"
                            />
                            {draftCap !== room.capacity && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCapacitySave(activeBlock.id, room.id, room.capacity)
                                }
                                className="text-[11px] font-semibold text-[#102C54] underline"
                              >
                                Save
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                          <span className={isFull ? 'text-[#741B35] font-semibold' : 'text-[#166534]'}>
                            {occupied}/{room.capacity} occupied
                          </span>
                          <span className="block font-sans text-[11px] text-[#0B1F3D]/55">
                            {available} bed{available === 1 ? '' : 's'} free
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {occupied === 0 ? (
                            <span className="text-[#0B1F3D]/45">Vacant</span>
                          ) : (
                            <ul className="space-y-1.5">
                              {room.occupiedStudentIds.map((sid) => {
                                const stu = users.find((u) => u.id === sid);
                                return (
                                  <li
                                    key={sid}
                                    className="flex items-center justify-between gap-2 text-xs"
                                  >
                                    <span className="text-[#0B1F3D]">
                                      {stu?.name ?? sid}{' '}
                                      {stu?.registerNumber && (
                                        <span className="font-mono text-[11px] text-[#0B1F3D]/55">
                                          ({stu.registerNumber})
                                        </span>
                                      )}
                                      {stu?.departmentName && (
                                        <span className="block text-[11px] text-[#0B1F3D]/55">
                                          {stu.departmentName}
                                        </span>
                                      )}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPendingRemoval({
                                          blockId: activeBlock.id,
                                          roomId: room.id,
                                          studentId: sid,
                                          studentName: stu?.name ?? sid,
                                          roomNumber: room.roomNumber,
                                        })
                                      }
                                      className="text-[#741B35] hover:text-[#561226] p-1"
                                      aria-label={`Remove ${stu?.name ?? sid} from ${room.roomNumber}`}
                                    >
                                      <UserMinus className="h-3.5 w-3.5" />
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <select
                              value={assignState[room.id] ?? ''}
                              onChange={(e) =>
                                setAssignState((prev) => ({
                                  ...prev,
                                  [room.id]: e.target.value,
                                }))
                              }
                              disabled={isFull}
                              aria-label={`Select student for room ${room.roomNumber}`}
                              className="h-8 px-2 rounded border border-[#102C54]/20 bg-[#FFFDF5] text-xs max-w-[160px] disabled:opacity-50"
                            >
                              <option value="">
                                {isFull ? 'Room full' : 'Select student'}
                              </option>
                              {eligibleStudents
                                .filter((s) => !room.occupiedStudentIds.includes(s.id))
                                .map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name}
                                  </option>
                                ))}
                            </select>
                            <button
                              type="button"
                              disabled={isFull}
                              onClick={() => handleAssignStudent(activeBlock.id, room.id)}
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded border border-[#102C54]/20 text-[11px] font-semibold text-[#102C54] hover:bg-[#F5F1E3] disabled:opacity-45 whitespace-nowrap"
                            >
                              <UserPlus className="h-3 w-3" />
                              Assign
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingRemoval)}
        title="Remove Student from Room"
        description={
          pendingRemoval
            ? `Are you sure you want to unassign ${pendingRemoval.studentName} from room ${pendingRemoval.roomNumber}?`
            : ''
        }
        confirmLabel="Remove"
        destructive
        onCancel={() => setPendingRemoval(null)}
        onConfirm={async () => {
          if (pendingRemoval) {
            await unassignRoom(
              hostelType,
              pendingRemoval.blockId,
              pendingRemoval.roomId,
              pendingRemoval.studentId
            );
            setPendingRemoval(null);
          }
        }}
      />
    </div>
  );
}
