/// <reference types="vite-plugin-svgr/client" />
import { NavLink } from "react-router-dom";
import MagicBinderLogo from "../assets/MagicBinderLogo.svg?react";
import { useAuthStore } from "../stores/useAuthStore";
import { DropDownMenu } from "./DropDownMenu";


export const NavBar = () => {

  const accessToken = useAuthStore((state) => Boolean(state.accessToken))
  
  return(
    <div>
      <div
        className="px-4 max-w-full min-h-15 grid grid-cols-[1fr_2fr_1fr] w-screen bg-papyrus-white/20" 
      >
        <div
          className="flex"
        >
          <NavLink
            to={`${accessToken ? "/profilepage" : "/"}`}
            className="hidden sm:flex items-center w-18 sm:w-full"
          >
            {<MagicBinderLogo
              className="max-h-15 max-w-15 transition delay-80 hover:text-baltic-blue hover:scale-105 hover:animate-spin-slow"
              aria-label="A logo of a binder inside a circle"
              role="button"
              fill="currentColor"
            />}
          </NavLink>
        </div>
        <div
          className="col-start-1 sm:col-start-2"
        >
          <NavLink
            to={`${accessToken ? "/profilepage" : "/"}`}
          >
            <h1
              className="font-satans-minions whitespace-nowrap leading-none m-0 self-center text-[clamp(2.5rem,6vw,5rem)] text-center text-air-force-blue text-shadow-md text-shadow-pitch-black"
            >
              Magic Binder
            </h1>
          </NavLink>
        </div>
        <div
          className="flex items-center justify-end relative"
        >
          <DropDownMenu />
        </div>
      </div>
    </div>
  )
}