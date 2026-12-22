import { Hostel, HostelBlock, HostelRoom, User } from '../types';
import { createLocalStorageRepository, STORAGE_KEYS } from './storageService';

const hostelRepo = createLocalStorageRepository<Hostel>(STORAGE_KEYS.hostels);

export function getAllHostels(): Hostel[] {
  return hostelRepo.getAll();
}

export function getHostelByType(type: 'boys' | 'girls'): Hostel | undefined {
  return hostelRepo.getAll().find((h) => h.type === type);
}

export function updateHostelName(
  type: 'boys' | 'girls',
  name: string
): { ok: true; hostel: Hostel } | { ok: false; error: string } {
  const hostel = getHostelByType(type);
  if (!hostel) return { ok: false, error: 'Hostel record not found.' };
  if (!name.trim()) return { ok: false, error: 'Hostel name cannot be empty.' };
  const updated: Hostel = { ...hostel, name: name.trim() };
  hostelRepo.upsert(updated);
  return { ok: true, hostel: updated };
}

export function addHostelBlock(
  type: 'boys' | 'girls',
  blockName: string,
  floors: string[]
): { ok: true; hostel: Hostel } | { ok: false; error: string } {
  const hostel = getHostelByType(type);
  if (!hostel) return { ok: false, error: 'Hostel record not found.' };
  const cleanName = blockName.trim();
  if (!cleanName) return { ok: false, error: 'Block name is required.' };
  if (floors.length === 0) return { ok: false, error: 'Select at least one floor.' };

  if (hostel.blocks.some((b) => b.name.toLowerCase() === cleanName.toLowerCase())) {
    return { ok: false, error: `Block "${cleanName}" already exists in ${hostel.name}.` };
  }

  const newBlock: HostelBlock = {
    id: `${type}-blk-${Date.now()}`,
    name: cleanName,
    floors,
    rooms: [],
  };

  const updated: Hostel = { ...hostel, blocks: [...hostel.blocks, newBlock] };
  hostelRepo.upsert(updated);
  return { ok: true, hostel: updated };
}

export function addHostelRoom(
  type: 'boys' | 'girls',
  blockId: string,
  roomNumber: string,
  floor: string,
  capacity: number
): { ok: true; hostel: Hostel } | { ok: false; error: string } {
  const hostel = getHostelByType(type);
  if (!hostel) return { ok: false, error: 'Hostel record not found.' };
  const block = hostel.blocks.find((b) => b.id === blockId);
  if (!block) return { ok: false, error: 'Selected block not found.' };

  const cleanRoom = roomNumber.trim().toUpperCase();
  if (!cleanRoom) return { ok: false, error: 'Room number is required.' };
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 8) {
    return { ok: false, error: 'Room capacity must be between 1 and 8 beds.' };
  }

  if (block.rooms.some((r) => r.roomNumber.toUpperCase() === cleanRoom)) {
    return { ok: false, error: `Room "${cleanRoom}" already exists in ${block.name}.` };
  }

  const newRoom: HostelRoom = {
    id: `${type}-rm-${Date.now()}`,
    roomNumber: cleanRoom,
    floor,
    capacity,
    occupiedStudentIds: [],
  };

  const updated: Hostel = {
    ...hostel,
    blocks: hostel.blocks.map((b) =>
      b.id === blockId ? { ...b, rooms: [...b.rooms, newRoom] } : b
    ),
  };
  hostelRepo.upsert(updated);
  return { ok: true, hostel: updated };
}

export function updateRoomCapacity(
  type: 'boys' | 'girls',
  blockId: string,
  roomId: string,
  capacity: number
): { ok: true; hostel: Hostel } | { ok: false; error: string } {
  const hostel = getHostelByType(type);
  if (!hostel) return { ok: false, error: 'Hostel record not found.' };
  const block = hostel.blocks.find((b) => b.id === blockId);
  const room = block?.rooms.find((r) => r.id === roomId);
  if (!block || !room) return { ok: false, error: 'Room not found.' };

  if (capacity < room.occupiedStudentIds.length) {
    return {
      ok: false,
      error: `Capacity cannot be lower than currently occupied beds (${room.occupiedStudentIds.length}).`,
    };
  }
  if (capacity > 8) {
    return { ok: false, error: 'Room capacity cannot exceed 8 beds.' };
  }

  const updated: Hostel = {
    ...hostel,
    blocks: hostel.blocks.map((b) =>
      b.id !== blockId
        ? b
        : {
            ...b,
            rooms: b.rooms.map((r) => (r.id === roomId ? { ...r, capacity } : r)),
          }
    ),
  };
  hostelRepo.upsert(updated);
  return { ok: true, hostel: updated };
}

export function assignStudentToRoom(
  type: 'boys' | 'girls',
  blockId: string,
  roomId: string,
  studentId: string,
  availableUsers: User[]
):
  | { ok: true; hostel: Hostel; placement: { hostelBlock: string; floor: string; roomNumber: string } }
  | { ok: false; error: string } {
  const hostel = getHostelByType(type);
  if (!hostel) return { ok: false, error: 'Hostel record not found.' };

  const student: User | undefined = availableUsers.find(
    (u) => u.id === studentId && u.role === 'student'
  );
  if (!student) return { ok: false, error: 'Selected student not found.' };
  if (student.hostelType !== type) {
    return {
      ok: false,
      error: `Student is not registered for the ${type === 'boys' ? 'Boys' : 'Girls'} Hostel.`,
    };
  }

  const targetBlock = hostel.blocks.find((b) => b.id === blockId);
  const targetRoom = targetBlock?.rooms.find((r) => r.id === roomId);
  if (!targetBlock || !targetRoom) return { ok: false, error: 'Target room not found.' };

  if (targetRoom.occupiedStudentIds.includes(studentId)) {
    return {
      ok: false,
      error: `${student.name} is already assigned to room ${targetRoom.roomNumber}.`,
    };
  }

  if (targetRoom.occupiedStudentIds.length >= targetRoom.capacity) {
    return {
      ok: false,
      error: `Room ${targetRoom.roomNumber} is at full capacity (${targetRoom.capacity}/${targetRoom.capacity} beds occupied).`,
    };
  }

  // Remove student from any previous room inside this hostel
  const updated: Hostel = {
    ...hostel,
    blocks: hostel.blocks.map((b) => ({
      ...b,
      rooms: b.rooms.map((r) => {
        const cleaned = r.occupiedStudentIds.filter((id) => id !== studentId);
        if (b.id === blockId && r.id === roomId) {
          return { ...r, occupiedStudentIds: [...cleaned, studentId] };
        }
        return { ...r, occupiedStudentIds: cleaned };
      }),
    })),
  };

  hostelRepo.upsert(updated);
  return {
    ok: true,
    hostel: updated,
    placement: {
      hostelBlock: targetBlock.name,
      floor: targetRoom.floor,
      roomNumber: targetRoom.roomNumber,
    },
  };
}

export function unassignStudentFromRoom(
  type: 'boys' | 'girls',
  blockId: string,
  roomId: string,
  studentId: string
): { ok: true; hostel: Hostel } | { ok: false; error: string } {
  const hostel = getHostelByType(type);
  if (!hostel) return { ok: false, error: 'Hostel record not found.' };

  const updated: Hostel = {
    ...hostel,
    blocks: hostel.blocks.map((b) =>
      b.id !== blockId
        ? b
        : {
            ...b,
            rooms: b.rooms.map((r) =>
              r.id !== roomId
                ? r
                : { ...r, occupiedStudentIds: r.occupiedStudentIds.filter((id) => id !== studentId) }
            ),
          }
    ),
  };

  hostelRepo.upsert(updated);
  return { ok: true, hostel: updated };
}

export function getHostelOccupancySummary(hostel: Hostel): {
  totalBlocks: number;
  totalRooms: number;
  totalCapacity: number;
  occupiedBeds: number;
  availableBeds: number;
} {
  let totalRooms = 0;
  let totalCapacity = 0;
  let occupiedBeds = 0;

  for (const block of hostel.blocks) {
    totalRooms += block.rooms.length;
    for (const room of block.rooms) {
      totalCapacity += room.capacity;
      occupiedBeds += room.occupiedStudentIds.length;
    }
  }

  return {
    totalBlocks: hostel.blocks.length,
    totalRooms,
    totalCapacity,
    occupiedBeds,
    availableBeds: Math.max(0, totalCapacity - occupiedBeds),
  };
}
