import { collection, query, where, getDocs, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

interface QuoteData {
  requestId: string;
  professionalAmount: number;
  note?: string;
}

export async function createQuote({ requestId, professionalAmount, note }: QuoteData) {
  const commission = professionalAmount * 0.15;
  const total = professionalAmount + commission;

  const requestRef = doc(db, 'serviceRequests', requestId);
  
  await updateDoc(requestRef, {
    quote: {
      amount: total,
      includesCommission: true,
      note,
    },
    status: 'quoted',
    updatedAt: Timestamp.now(),
  });

  return {
    total,
    commission,
    professionalAmount,
  };
}

export async function acceptQuote(requestId: string) {
  const requestRef = doc(db, 'serviceRequests', requestId);
  
  await updateDoc(requestRef, {
    status: 'accepted',
    updatedAt: Timestamp.now(),
  });
}

export async function completeJob(requestId: string, paymentId: string) {
  const requestRef = doc(db, 'serviceRequests', requestId);
  const paymentRef = doc(db, 'payments', paymentId);

  await updateDoc(requestRef, {
    status: 'completed',
    updatedAt: Timestamp.now(),
  });

  await updateDoc(paymentRef, {
    status: 'released',
    releasedAt: Timestamp.now(),
  });
}

export async function findNearbyProfessionals(
  lat: number,
  lng: number,
  category?: string,
  radiusKm: number = 10
) {
  const professionalsRef = collection(db, 'professionalProfiles');
  let q = query(professionalsRef, where('kycStatus', '==', 'verified'));
  
  const snapshot = await getDocs(q);
  const professionals: any[] = [];

  snapshot.forEach((doc) => {
    const data = doc.data();
    const profLat = data.baseLocation?.lat;
    const profLng = data.baseLocation?.lng;

    if (profLat && profLng) {
      const distance = haversineDistanceKm(lat, lng, profLat, profLng);
      
      if (distance <= radiusKm) {
        if (!category || data.category === category) {
          professionals.push({
            uid: doc.id,
            ...data,
            distance,
          });
        }
      }
    }
  });

  return professionals.sort((a, b) => a.distance - b.distance);
}

function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}