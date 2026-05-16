import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DashBoardMain, DashboardPrestataire } from "../Components";
import { fetchUser } from "../Features/user/userSlice";
import LoadingPage from "./LoadingPage";

export default function DashboardRouter() {
  const { userInfos } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(fetchUser());
  }, [dispatch]);

  // 🔥 LOGIQUE DE ROUTE
  return userInfos?.services?.length <= 0 ? (
    <DashboardPrestataire />
  ) : (
    <DashBoardMain />
  );
}
