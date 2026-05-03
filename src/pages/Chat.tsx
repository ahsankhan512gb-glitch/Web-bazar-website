import React, { useEffect, useState, useRef } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useUser } from '../components/UserProvider';
import { Send, MapPin, Camera } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: any;
}

interface Conversation {
  id: string;
  participants: string[];
  adId: string;
  lastMessage: string;
  updatedAt: any;
  otherUser?: any;
  adData?: any;
}

export const Chat = () => {
  const { user } = useUser();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedChat, setSelectedChat] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const convs = await Promise.all(snapshot.docs.map(async (d) => {
        const data = d.data() as Conversation;
        const otherUserId = data.participants.find(p => p !== user.uid);
        
        // Fetch other user info
        let otherUser = { displayName: 'Unknown' };
        if (otherUserId) {
          const userDoc = await getDoc(doc(db, 'users', otherUserId));
          if (userDoc.exists()) otherUser = userDoc.data() as any;
        }

        // Fetch ad info
        let adData = { title: 'Ad', images: [] };
        if (data.adId) {
          const adDoc = await getDoc(doc(db, 'ads', data.adId));
          if (adDoc.exists()) adData = adDoc.data() as any;
        }

        return { id: d.id, ...data, otherUser, adData };
      }));
      setConversations(convs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!selectedChat) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'conversations', selectedChat.id, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
      scrollToBottom();
    });

    return () => unsubscribe();
  }, [selectedChat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedChat || !newMessage.trim()) return;

    const text = newMessage;
    setNewMessage('');

    try {
      await addDoc(collection(db, 'conversations', selectedChat.id, 'messages'), {
        senderId: user.uid,
        text,
        createdAt: serverTimestamp()
      });

      await updateDoc(doc(db, 'conversations', selectedChat.id), {
        lastMessage: text,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return <div className="p-20 text-center font-bold text-[#002f34]">Please login to view your chats.</div>;

  return (
    <div className="bg-[#f2f4f5] h-[calc(100vh-140px)] md:h-[calc(100vh-80px)]">
      <div className="w-full max-w-7xl mx-auto h-full px-0 md:px-4 py-0 md:py-6">
        <div className="bg-white h-full border border-gray-200 shadow-sm flex rounded-[4px] overflow-hidden">
          
          {/* Chat List */}
          <div className={`w-full md:w-96 border-r border-gray-100 flex flex-col ${selectedChat ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-6 border-b border-gray-100">
               <h1 className="text-xl font-black text-[#002f34] uppercase tracking-tight">Chats</h1>
            </div>
            
            <div className="flex-grow overflow-y-auto">
              {loading ? (
                <div className="p-4 space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-50 rounded animate-pulse" />
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-10 text-center text-gray-400 text-sm italic">No chats yet</div>
              ) : (
                conversations.map(conv => (
                  <div 
                    key={conv.id}
                    onClick={() => setSelectedChat(conv)}
                    className={`p-4 flex items-center gap-4 cursor-pointer transition-colors border-b border-gray-50 ${selectedChat?.id === conv.id ? 'bg-teal-50 border-teal-200' : 'hover:bg-gray-50'}`}
                  >
                    <div className="relative shrink-0">
                      <img src={conv.otherUser?.photoURL || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop'} className="w-12 h-12 rounded-full border border-gray-100" alt="" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <p className="font-bold text-[#002f34] truncate">{conv.otherUser?.displayName}</p>
                        <span className="text-[10px] text-gray-400 font-bold uppercase shrink-0">
                          {conv.updatedAt ? formatDistanceToNow(conv.updatedAt.toDate(), { addSuffix: false }) : ''}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 truncate font-bold">{conv.adData?.title}</p>
                      <p className="text-xs text-gray-600 truncate mt-1">{conv.lastMessage}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Chat */}
          <div className={`flex-grow flex flex-col bg-[#f7f8f8] ${!selectedChat ? 'hidden md:flex' : 'flex'}`}>
            {selectedChat ? (
              <>
                {/* Header */}
                <div className="bg-white p-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setSelectedChat(null)} className="md:hidden text-gray-400">
                       <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
                    </button>
                    <img src={selectedChat.otherUser?.photoURL} className="w-10 h-10 rounded-full border border-gray-100" alt="" />
                    <div>
                      <p className="font-bold text-sm text-[#002f34]">{selectedChat.otherUser?.displayName}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight truncate max-w-[200px]">{selectedChat.adData?.title}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-100">
                      <Camera className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-grow overflow-y-auto p-4 space-y-4">
                   <div className="flex justify-center my-6">
                      <div className="bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm flex items-center gap-3">
                         <img src={selectedChat.adData?.images[0]} className="w-10 h-10 object-cover rounded" alt="" />
                         <div>
                            <p className="text-xs font-bold text-[#002f34]">{selectedChat.adData?.title}</p>
                            <p className="text-[10px] text-teal-600 font-black">Rs {(selectedChat.adData?.price || 0).toLocaleString()}</p>
                         </div>
                      </div>
                   </div>

                   <AnimatePresence>
                     {messages.map((msg) => (
                       <motion.div 
                         key={msg.id}
                         initial={{ opacity: 0, y: 5 }}
                         animate={{ opacity: 1, y: 0 }}
                         className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}
                       >
                         <div className={`max-w-[75%] p-3 rounded-[12px] shadow-sm text-sm ${
                           msg.senderId === user.uid 
                             ? 'bg-teal-600 text-white rounded-br-none' 
                             : 'bg-white text-[#002f34] rounded-bl-none border border-gray-100'
                         }`}>
                           <p>{msg.text}</p>
                           <p className={`text-[9px] mt-1 text-right font-bold ${msg.senderId === user.uid ? 'text-white/70' : 'text-gray-400'}`}>
                             {msg.createdAt ? formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true }) : ''}
                           </p>
                         </div>
                       </motion.div>
                     ))}
                   </AnimatePresence>
                   <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex items-center gap-3">
                  <input 
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-grow bg-gray-50 border border-gray-200 rounded-full px-6 py-3 text-sm focus:outline-none focus:border-teal-500 transition-all font-medium"
                  />
                  <button 
                    type="submit"
                    className="w-12 h-12 bg-[#002f34] text-white rounded-full flex items-center justify-center hover:bg-[#003f46] transition-all shadow-md active:scale-95"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center text-center p-10">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                   <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                </div>
                <h2 className="text-xl font-bold text-[#002f34] mb-2 uppercase tracking-tight">Select a chat</h2>
                <p className="text-gray-400 text-sm max-w-xs">Connecting you with buyers and sellers in real-time. Select a conversation to start chatting.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
