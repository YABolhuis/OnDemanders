import Ionicons from '@expo/vector-icons/Ionicons';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { Coordinate } from '@/lib/distance';
import { useSession } from '@/lib/session';

export type { Coordinate };

export type Task = {
  id: string;
  title: string;
  /** In cents. What the client has reserved on their account for this task. */
  price: number;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
  place: string;
  address: string;
  coordinate: Coordinate;
  client: string;
  description: string;
};

/** Test data until tasks come from Supabase. */
export const TASKS: Task[] = [
  {
    id: 'warffum-lawn',
    title: 'Mow the lawn',
    price: 2500,
    category: 'Garden',
    icon: 'leaf',
    place: 'Warffum',
    address: 'Hoofdstraat, Warffum',
    coordinate: { latitude: 53.3923, longitude: 6.5609 },
    client: 'Jan de Vries',
    description: 'Mow the back garden, about 80 m². The mower is in the shed.',
  },
  {
    id: 'winsum-moving',
    title: 'Carry boxes to the attic',
    price: 3500,
    category: 'Moving',
    icon: 'cube',
    place: 'Winsum',
    address: 'Hoofdstraat, Winsum',
    coordinate: { latitude: 53.3297, longitude: 6.5186 },
    client: 'Anouk Bakker',
    description: 'About 20 moving boxes from the hallway up to the attic. Narrow stairs, nothing heavy.',
  },
  {
    id: 'middelstum-windows',
    title: 'Clean the windows',
    price: 4000,
    category: 'Cleaning',
    icon: 'sparkles',
    place: 'Middelstum',
    address: 'Burgemeester Bulthuisstraat, Middelstum',
    coordinate: { latitude: 53.3476, longitude: 6.6412 },
    client: 'Pieter Smit',
    description: 'Inside and outside of a detached house, ten windows. Ladder and bucket are there.',
  },
  {
    id: 'groningen-wardrobe',
    title: 'Assemble a wardrobe',
    price: 4500,
    category: 'Handyman',
    icon: 'hammer',
    place: 'Groningen',
    address: 'Folkingestraat, Groningen',
    coordinate: { latitude: 53.2148, longitude: 6.5676 },
    client: 'Sanne Mulder',
    description: 'A flat-pack wardrobe with two doors, still in the box. Bring your own screwdriver.',
  },
  {
    id: 'groningen-groceries',
    title: 'Do the weekly groceries',
    price: 1500,
    category: 'Errands',
    icon: 'cart',
    place: 'Groningen',
    address: 'Oosterpoort, Groningen',
    coordinate: { latitude: 53.209, longitude: 6.58 },
    client: 'Henk Visser',
    description: 'A shopping list of about 25 items from the Albert Heijn around the corner, delivered to my door.',
  },
  {
    id: 'groningen-dog',
    title: 'Walk the dog',
    price: 1200,
    category: 'Pets',
    icon: 'paw',
    place: 'Groningen',
    address: 'Noorderplantsoen, Groningen',
    coordinate: { latitude: 53.224, longitude: 6.556 },
    client: 'Lotte Hoekstra',
    description: 'An hour in the Noorderplantsoen with Bram, a friendly labrador. Leash and bags provided.',
  },
  {
    id: 'amsterdam-noord-bike',
    title: 'Fix a flat bike tyre',
    price: 2000,
    category: 'Handyman',
    icon: 'bicycle',
    place: 'Amsterdam-Noord',
    address: 'Van der Pekstraat, Amsterdam',
    coordinate: { latitude: 52.3935, longitude: 4.9105 },
    client: 'Daan Jansen',
    description: 'Rear tyre of a city bike with hub gears. I have a new inner tube.',
  },
  {
    id: 'amsterdam-noord-painting',
    title: 'Paint a bedroom wall',
    price: 6000,
    category: 'Painting',
    icon: 'brush',
    place: 'Amsterdam-Noord',
    address: 'Buikslotermeerplein, Amsterdam',
    coordinate: { latitude: 52.4005, longitude: 4.9325 },
    client: 'Emma de Boer',
    description: 'One wall of about 12 m², white. Paint, rollers and tape are already here.',
  },
  {
    id: 'amsterdam-noord-plants',
    title: 'Water the plants for a week',
    price: 2500,
    category: 'Garden',
    icon: 'flower',
    place: 'Amsterdam-Noord',
    address: 'Nieuwendammerdijk, Amsterdam',
    coordinate: { latitude: 52.3985, longitude: 4.9405 },
    client: 'Ruben Meijer',
    description: 'Balcony and indoor plants, every other day while we are on holiday. Keys handed over in person.',
  },
  {
    id: 'amsterdam-zuid-moving',
    title: 'Help move a sofa',
    price: 3000,
    category: 'Moving',
    icon: 'cube',
    place: 'Amsterdam-Zuid',
    address: 'Rivierenbuurt, Amsterdam',
    coordinate: { latitude: 52.3465, longitude: 4.9015 },
    client: 'Fleur van Dijk',
    description: 'A three-seater sofa from the second floor down to a van. There is a wide staircase.',
  },
  {
    id: 'amsterdam-zuid-cleaning',
    title: 'Clean an apartment',
    price: 5500,
    category: 'Cleaning',
    icon: 'sparkles',
    place: 'Amsterdam-Zuid',
    address: 'De Pijp, Amsterdam',
    coordinate: { latitude: 52.3525, longitude: 4.8935 },
    client: 'Noah Peters',
    description: 'Two-room apartment, about three hours: kitchen, bathroom, floors. Supplies are there.',
  },
  {
    id: 'amsterdam-zuid-laptop',
    title: 'Set up a new laptop',
    price: 3500,
    category: 'Tech',
    icon: 'laptop',
    place: 'Amsterdam-Zuid',
    address: 'Zuidas, Amsterdam',
    coordinate: { latitude: 52.3395, longitude: 4.8735 },
    client: 'Julia Willems',
    description: 'Move files and email from my old laptop to the new one and install a printer.',
  },
  {
    id: 'utrecht-flyers',
    title: 'Hand out flyers',
    price: 4000,
    category: 'Errands',
    icon: 'megaphone',
    place: 'Utrecht',
    address: 'Oudegracht, Utrecht',
    coordinate: { latitude: 52.0907, longitude: 5.1214 },
    client: 'Thomas Vos',
    description: 'Two hours handing out flyers for our new coffee bar in the city centre on Saturday.',
  },
  {
    id: 'rotterdam-shelves',
    title: 'Hang three shelves',
    price: 3000,
    category: 'Handyman',
    icon: 'hammer',
    place: 'Rotterdam',
    address: 'Witte de Withstraat, Rotterdam',
    coordinate: { latitude: 51.9165, longitude: 4.4775 },
    client: 'Sophie Bos',
    description: 'Three floating shelves on a brick wall. Bring a drill; the shelves and plugs are here.',
  },
];

export function formatPrice(cents: number) {
  return `€ ${(cents / 100).toFixed(2).replace('.', ',')}`;
}

/** Parses "25", "25,5" or "25.50" into cents. */
export function parsePrice(text: string) {
  const value = Number(text.trim().replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) : null;
}

export type Message = {
  id: string;
  from: 'me' | 'contact' | 'system';
  text: string;
  at: number;
};

/**
 * The three steps a worker goes through on an accepted task. `step` is the furthest step that has
 * been started: 0 before anything, then 1 make an offer, 2 approve work, 3 send payment request,
 * and 4 once the payment request is sent.
 */
export type Workflow = {
  step: number;
  agreedPrice?: number;
  signedBy?: string;
  reviewRequested?: boolean;
};

export const STEPS = ['Make an offer', 'Approve work', 'Send payment request'] as const;

export type AccountMode = 'freelancer' | 'client';

/** A task the user posted as a client. Its price is reserved from the client balance. */
export type PostedTask = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  address: string;
  postedAt: number;
};

type Work = {
  accepted: string[];
  workflows: Record<string, Workflow>;
  messages: Record<string, Message[]>;
  mode: AccountMode;
  /** In cents. Mock amounts until payments exist. */
  balances: Record<AccountMode, number>;
  posted: PostedTask[];
  /** Task ids the user marked with a heart. */
  favourites: string[];
  /** When each chat was last open, to tell which have new messages from the client. */
  chatReadAt: Record<string, number>;
};

const EMPTY: Work = {
  accepted: [],
  workflows: {},
  messages: {},
  chatReadAt: {},
  mode: 'freelancer',
  balances: { freelancer: 0, client: 2500 },
  posted: [],
  favourites: [],
};

type TasksState = Work & {
  accept: (taskId: string) => void;
  send: (taskId: string, text: string, from?: Message['from']) => void;
  updateWorkflow: (taskId: string, change: Partial<Workflow>) => void;
  /** Pays the freelancer, as if the client's reserved money arrived. */
  addToBalance: (cents: number) => void;
  setMode: (mode: AccountMode) => void;
  /** False when the client balance can't cover the price. */
  postTask: (task: Omit<PostedTask, 'id' | 'postedAt'>) => boolean;
  toggleFavourite: (taskId: string) => void;
  markChatRead: (taskId: string) => void;
  /** Accepted tasks whose chat has a message from the client the user hasn't seen. */
  unreadChats: string[];
};

const TasksContext = createContext<TasksState | null>(null);

function storageKey(userId: string) {
  return `ondemanders.work.v1.${userId}`;
}

function load(userId: string): Work {
  try {
    const saved = localStorage.getItem(storageKey(userId));
    if (!saved) return EMPTY;
    const stored = JSON.parse(saved) as Partial<Work>;
    const data = { ...EMPTY, ...stored };
    // Chats from before read tracking existed count as read.
    if (!stored.chatReadAt) {
      data.chatReadAt = Object.fromEntries(Object.keys(data.messages).map((id) => [id, Date.now()]));
    }
    return data;
  } catch {
    return EMPTY;
  }
}

let nextId = 0;
function message(from: Message['from'], text: string): Message {
  nextId += 1;
  return { id: `${Date.now()}-${nextId}`, from, text, at: Date.now() };
}

/** Accepted tasks, their chats and workflow, kept on the device per signed-in user for now. */
export function TasksProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id;
  const [work, setWork] = useState<{ userId?: string; data: Work }>(() => ({
    userId,
    data: userId ? load(userId) : EMPTY,
  }));

  // A different account signs in on the same device.
  if (work.userId !== userId) {
    setWork({ userId, data: userId ? load(userId) : EMPTY });
  }

  useEffect(() => {
    if (work.userId) localStorage.setItem(storageKey(work.userId), JSON.stringify(work.data));
  }, [work]);

  const change = useCallback((update: (data: Work) => Work) => {
    setWork((current) => {
      const data = update(current.data);
      return data === current.data ? current : { ...current, data };
    });
  }, []);

  const accept = useCallback(
    (taskId: string) =>
      change((data) => {
        const task = TASKS.find((entry) => entry.id === taskId);
        if (!task || data.accepted.includes(taskId)) return data;
        const firstName = task.client.split(' ')[0];
        return {
          ...data,
          accepted: [...data.accepted, taskId],
          messages: {
            ...data.messages,
            [taskId]: [
              message('system', `You accepted "${task.title}" for ${formatPrice(task.price)}.`),
              message('contact', `Hi! Thanks for accepting. I'm ${firstName}, let me know if you have any questions.`),
            ],
          },
        };
      }),
    [change],
  );

  const send = useCallback(
    (taskId: string, text: string, from: Message['from'] = 'me') =>
      change((data) => ({
        ...data,
        messages: { ...data.messages, [taskId]: [...(data.messages[taskId] ?? []), message(from, text)] },
      })),
    [change],
  );

  const updateWorkflow = useCallback(
    (taskId: string, update: Partial<Workflow>) =>
      change((data) => ({
        ...data,
        workflows: {
          ...data.workflows,
          [taskId]: { ...(data.workflows[taskId] ?? { step: 0 }), ...update },
        },
      })),
    [change],
  );

  const addToBalance = useCallback(
    (cents: number) =>
      change((data) => ({
        ...data,
        balances: { ...data.balances, freelancer: data.balances.freelancer + cents },
      })),
    [change],
  );

  const setMode = useCallback(
    (mode: AccountMode) => change((data) => ({ ...data, mode })),
    [change],
  );

  const postTask = useCallback(
    (task: Omit<PostedTask, 'id' | 'postedAt'>) => {
      if (task.price > work.data.balances.client) return false;
      change((data) => ({
        ...data,
        balances: { ...data.balances, client: data.balances.client - task.price },
        posted: [{ ...task, id: `posted-${Date.now()}`, postedAt: Date.now() }, ...data.posted],
      }));
      return true;
    },
    [change, work.data.balances.client],
  );

  const toggleFavourite = useCallback(
    (taskId: string) =>
      change((data) => ({
        ...data,
        favourites: data.favourites.includes(taskId)
          ? data.favourites.filter((id) => id !== taskId)
          : [...data.favourites, taskId],
      })),
    [change],
  );

  const markChatRead = useCallback(
    (taskId: string) =>
      change((data) => {
        const last = data.messages[taskId]?.at(-1);
        if (!last || (data.chatReadAt[taskId] ?? 0) >= last.at) return data;
        return { ...data, chatReadAt: { ...data.chatReadAt, [taskId]: last.at } };
      }),
    [change],
  );

  const value = useMemo(() => {
    const { accepted, messages, chatReadAt } = work.data;
    const unreadChats = accepted.filter((taskId) =>
      (messages[taskId] ?? []).some(
        (entry) => entry.from === 'contact' && entry.at > (chatReadAt[taskId] ?? 0),
      ),
    );
    return {
      ...work.data,
      accept,
      send,
      updateWorkflow,
      addToBalance,
      setMode,
      postTask,
      toggleFavourite,
      markChatRead,
      unreadChats,
    };
  }, [
    work.data,
    accept,
    send,
    updateWorkflow,
    addToBalance,
    setMode,
    postTask,
    toggleFavourite,
    markChatRead,
  ]);

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const state = useContext(TasksContext);
  if (!state) throw new Error('useTasks needs a TasksProvider');
  return state;
}

export function taskById(id: string | undefined) {
  return TASKS.find((task) => task.id === id);
}
