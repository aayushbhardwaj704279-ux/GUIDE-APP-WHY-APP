import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './errorUtils';

export interface Resource {
  id: string;
  name: string;
  type: 'room' | 'lab' | 'hall' | 'equipment';
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  capacity: number;
  location: string;
  imageUrl?: string;
  currentBookingId?: string;
}

export interface Booking {
  id: string;
  resourceId: string;
  userId: string;
  userName: string;
  startTime: any;
  endTime: any;
  status: 'active' | 'completed' | 'cancelled' | 'no-show';
  createdAt: any;
}

export function useResources() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'resources'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource));
      setResources(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'resources');
    });

    return () => unsubscribe();
  }, []);

  const addResource = async (resource: Omit<Resource, 'id'>) => {
    try {
      await addDoc(collection(db, 'resources'), {
        ...resource,
        lastUpdated: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'resources');
    }
  };

  const updateResource = async (id: string, updates: Partial<Resource>) => {
    try {
      await updateDoc(doc(db, 'resources', id), {
        ...updates,
        lastUpdated: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `resources/${id}`);
    }
  };

  return { resources, loading, addResource, updateResource };
}

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'bookings'), orderBy('startTime', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });

    return () => unsubscribe();
  }, []);

  const createBooking = async (booking: Omit<Booking, 'id' | 'createdAt'>) => {
    try {
      const docRef = await addDoc(collection(db, 'bookings'), {
        ...booking,
        createdAt: serverTimestamp()
      });
      // Update resource status
      await updateDoc(doc(db, 'resources', booking.resourceId), {
        status: 'reserved',
        currentBookingId: docRef.id
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'bookings');
    }
  };

  const cancelBooking = async (bookingId: string, resourceId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status: 'cancelled' });
      await updateDoc(doc(db, 'resources', resourceId), {
        status: 'available',
        currentBookingId: null
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  return { bookings, loading, createBooking, cancelBooking };
}
