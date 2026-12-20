"use client";
import {createContext} from "react"
import {them} from './Them'

export const ThemContext=createContext(them);
type ThemContxtProviderProps={
    children:React.ReactNode;
}
export  const ThemContextProvider=({children}:ThemContxtProviderProps)=>{
return <ThemContext.Provider value={them} >
{children}
</ThemContext.Provider>

}