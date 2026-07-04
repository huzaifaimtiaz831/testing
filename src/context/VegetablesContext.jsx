import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const VegetablesContext = createContext();

export function VegetablesProvider({ children }) {
  const [vegetables, setVegetables] = useState([]);
  const [loading, setLoading] = useState(true);

  const refetch = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("vegetables").select("*").order("name");
    if (!error) setVegetables(data || []);
    setLoading(false);
  };

  useEffect(() => {
    refetch();
  }, []);

  return (
    <VegetablesContext.Provider value={{ vegetables, loading, refetch }}>
      {children}
    </VegetablesContext.Provider>
  );
}

export const useVegetables = () => useContext(VegetablesContext);
