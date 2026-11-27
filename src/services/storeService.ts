import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase/client';
import { CustomerInquiry, Order, Product, StoreSettings } from '../types/store';

export function subscribeProducts(
  onUpdate: (products: Product[]) => void,
  onError?: (err: unknown) => void
) {
  return onSnapshot(
    collection(db, 'products'),
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as Product);
      onUpdate(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    }
  );
}

export function subscribeStoreSettings(
  onUpdate: (settings: StoreSettings | null) => void,
  onError?: (err: unknown) => void
) {
  return onSnapshot(
    doc(db, 'settings', 'store'),
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data() as StoreSettings);
      } else {
        onUpdate(null);
      }
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, 'settings/store');
      }
    }
  );
}

export function subscribeOrders(
  onUpdate: (orders: Order[]) => void,
  onError?: (err: unknown) => void
) {
  return onSnapshot(
    collection(db, 'orders'),
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as Order);
      onUpdate(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    }
  );
}

export function subscribeInquiries(
  onUpdate: (inquiries: CustomerInquiry[]) => void,
  onError?: (err: unknown) => void
) {
  return onSnapshot(
    collection(db, 'inquiries'),
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as CustomerInquiry);
      onUpdate(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      }
    }
  );
}

export async function saveProductToFirestore(product: Product): Promise<void> {
  const safeProduct: Product = {
    ...product,
    id: product.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
    title: product.title.trim().slice(0, 180),
    brand: product.brand.trim().slice(0, 60),
    categoryName: product.categoryName.trim().slice(0, 80),
    image: product.image.trim().slice(0, 600),
    gallery: (product.gallery || [product.image]).slice(0, 10),
    keyHighlights: (product.keyHighlights || []).slice(0, 12),
    variants: (product.variants || []).slice(0, 12),
    specs: (product.specs || []).slice(0, 30),
    price: Math.max(0, Number(product.price) || 0),
    regularPrice: Math.max(0, Number(product.regularPrice) || 0),
  };
  const path = `products/${safeProduct.id}`;
  try {
    await setDoc(doc(db, 'products', safeProduct.id), safeProduct);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStoreSettingsToFirestore(settings: StoreSettings): Promise<void> {
  const path = 'settings/store';
  try {
    await setDoc(doc(db, 'settings', 'store'), settings);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderInFirestore(order: Order): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    await setDoc(doc(db, 'orders', order.id), order);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusInFirestore(
  order: Order,
  status: Order['status']
): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    await setDoc(doc(db, 'orders', order.id), { ...order, status }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchOrderByIdFromFirestore(orderId: string): Promise<Order | null> {
  const cleanId = orderId.trim();
  if (!cleanId) return null;
  try {
    const snap = await getDoc(doc(db, 'orders', cleanId));
    return snap.exists() ? (snap.data() as Order) : null;
  } catch {
    return null;
  }
}

export async function submitInquiryToFirestore(inquiry: CustomerInquiry): Promise<void> {
  const path = `inquiries/${inquiry.id}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiry.id), inquiry);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteInquiryFromFirestore(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function bootstrapFirestoreIfEmpty(
  defaultProducts: Product[],
  defaultSettings: StoreSettings,
  defaultOrders: Order[]
): Promise<void> {
  try {
    const settingsRef = doc(db, 'settings', 'store');
    const settingsSnap = await getDoc(settingsRef);
    const existingProductsSnap = await getDocs(collection(db, 'products'));

    if (settingsSnap.exists() && !existingProductsSnap.empty) {
      return;
    }

    const batch = writeBatch(db);

    if (!settingsSnap.exists()) {
      batch.set(settingsRef, defaultSettings);
    }

    if (existingProductsSnap.empty) {
      for (const product of defaultProducts) {
        batch.set(doc(db, 'products', product.id), product);
      }
    }

    const existingOrdersSnap = await getDocs(collection(db, 'orders'));
    if (existingOrdersSnap.empty) {
      for (const ord of defaultOrders) {
        batch.set(doc(db, 'orders', ord.id), ord);
      }
    }

    await batch.commit();
  } catch {
    // Fail silently if rules aren't published or offline
  }
}

export async function uploadImageToImgBB(file: File): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in as Admin before uploading images.');
  }

  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });

  const idToken = await currentUser.getIdToken();
  const response = await fetch('/api/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      imageBase64: base64,
      name: file.name.replace(/\.[^.]+$/, ''),
    }),
  });

  const data = (await response.json()) as { url?: string; error?: string };
  if (!response.ok || !data.url) {
    throw new Error(data.error || 'Image upload failed.');
  }

  return data.url;
}
