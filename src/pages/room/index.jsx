import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { toast } from "react-toastify";
import { useNavigate, useOutletContext } from "react-router-dom";
// console.log(auth)

const Room = () => {
  const navigate = useNavigate();

  const user = useOutletContext();
  // console.log(user)
  const handleLogout = () => {
    signOut(auth).then(() => toast.success("Oturum Kapatıldı"));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const room = e.target[0].value.trim().toLowerCase().replaceAll(" ", "-");

    if (!room) return toast.info("Oda ismi giriniz.");

    return navigate(`/chat/${room}`);
  };

  return (
    <div className="wrapper">
      <form onSubmit={handleSubmit} className="box flex flex-col gap-10">
        <h1 className="text-2xl">Chat Odası</h1>
        <p>
          Selam, {user?.displayName} <br /> Hangi odaya gireceksin?
        </p>
        <input
          type="text"
          placeholder="örn: haftasonu"
          className="border border-gray-300 rounded-md shadow-lg p-2! px-4!"
        />

        <button type="submit" className="btn bg-zinc-700 text-white">
          Odaya Gir
        </button>
        <button onClick={handleLogout} className="btn bg-red-500 text-white">
          Çıkış Yap
        </button>
      </form>
    </div>
  );
};

export default Room;
