import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { useEffect, useState, useRef } from "react";
import { auth, db } from "../../firebase";
import Message from "./message";
import Arrow from "./arrow";

const List = ({ room }) => {
  const [messages, setMessages] = useState([]);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const lastMessageRef = useRef();
  const audioRef = useRef(new Audio("/notify.mp3"));
  const prevMessagesLength = useRef(0);

  useEffect(() => {
    const collectionRef = collection(db, "messages");

    //sorgu ayarları
    const q = query(
      collectionRef,
      where("room", "==", room),
      orderBy("createdAt", "asc"),
    );

    const unsub = onSnapshot(q, (snapshot) => {
      // console.log(snapshot.docs[0].data())

      const temp = [];

      snapshot.docs.forEach((doc) => {
        temp.push(doc.data());
      });

      // console.log(temp);
      setMessages(temp);

      return () => unsub();
    });
  }, []);
  // console.log(messages);

  // her yeni mesaj geldiğinde
  useEffect(() => {
    if (messages.length > 1) {
      // gönderilen son mesaja eriş
      const lastMsg = messages.at(-1);

      // kullanıcı yukardıdayken yeni mesaj gelirse
      if (messages.length > prevMessagesLength.current && !isAtBottom) {
        // atılan son mesajı farklı kullanıcı attıysa unread state'ini arttır
        if (lastMsg.author.id !== auth.currentUser.uid) {
          setUnreadCount((prev) => prev + 1);
        }
      }

      // toplam mesaj saysını referansa aktar
      prevMessagesLength.current = messages.length;

      // mesaj geldiğinde son mesaja odaklan ve bildirimi oynat
      if (lastMsg.author.id === auth.currentUser.uid) {
        // eğer son mesajı aktif kullanıcı attıysa her koşulda kaydır
        scrollToBottom();
      } else if (isAtBottom) {
        // son mesajı başka biri attıysa ve en aşağıdaysa kaydır ve bildirim at
        scrollToBottom();
        playSound();
      }
    }
  }, [messages]);

  //aşağı kaydırma
  const scrollToBottom = () => {
    lastMessageRef.current.scrollIntoView();
    // okunmamış mesaj sayısını sıfırla
    setUnreadCount(0);
  };

  // kaydırma anında çalışır
  const handleScroll = (e) => {

    const { scrollTop, clientHeight, scrollHeight } = e.target;

    // kullanıcı sayfanın en alttaki 150px'lik kısmında mı?
    setIsAtBottom(scrollTop + clientHeight >= scrollHeight - 150);
  };

  const playSound = () => {
    audioRef.current.currentTime = 0;
    audioRef.current.play();
  };

  return (
    <main
      onScroll={handleScroll}
      className="flex-1 p-3! flex flex-col gap-3 w-full overflow-y-auto relative"
    >
      {messages.length < 1 ? (
        <div className="h-full grid place-items-center text-zinc-400">
          <p>Sohbete ilk mesajı gönderin</p>
        </div>
      ) : (
        messages.map((i, key) => <Message item={i} key={key} />)
      )}
      <div ref={lastMessageRef} />

      <Arrow
        unreadCount={unreadCount}
        scrollToBottom={scrollToBottom}
        isAtBottom={isAtBottom}
      />
    </main>
  );
};

export default List;
