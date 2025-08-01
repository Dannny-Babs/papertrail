"use client";

import { useState, useEffect } from "react";

export function useTempUser() {
  const [tempUserId, setTempUserId] = useState<string | null>(null);

  useEffect(() => {
    // Get existing temp user ID from localStorage
    const existingId = localStorage.getItem("tempUserId");
    if (existingId) {
      setTempUserId(existingId);
    }
  }, []);

  const createTempUser = () => {
    const newId = crypto.randomUUID();
    localStorage.setItem("tempUserId", newId);
    setTempUserId(newId);
    return newId;
  };

  const clearTempUser = () => {
    localStorage.removeItem("tempUserId");
    setTempUserId(null);
  };

  return {
    tempUserId,
    createTempUser,
    clearTempUser,
  };
}
