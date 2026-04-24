import { Outlet, Navigate } from "react-router-dom";
import { useState } from "react";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";
import Loader from "../loader";

const Protected = () => {
  const [user, setUser] = useState(undefined);

  //aktiif kullanıcı
  useEffect(() => {
    //giriş çıkış yapan kullanıcı verisi
    onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
  }, []);

  if (user === undefined) return <Loader />;

  if (user === null) return <Navigate to="/" replace />;
  return <Outlet context={user} />;
};

export default Protected;
