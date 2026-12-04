import type { ReactNode } from "react";
import { AVATAR_KEYS, type AvatarKey } from "@/lib/constants";

export type AvatarProps = { size?: number; className?: string; label?: string };

type FrameProps = AvatarProps & { background: string; children: ReactNode };

function AvatarFrame({ size = 72, className = "", label, background, children }: FrameProps) {
  return (
    <span
      className={`avatar-frame ${className}`}
      style={{ width: size, height: size, background }}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        {children}
      </svg>
    </span>
  );
}

function Fox({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-1), var(--avatar-art-2))"><path d="M28 42 25 16l23 17c7-3 17-3 24 0l23-17-3 27c7 8 7 25-1 36-7 10-18 16-34 16S37 88 30 78c-8-11-9-28-2-36Z" fill="var(--avatar-art-3)"/><path d="m27 22 17 13-14 8ZM93 22 76 35l14 8Z" fill="var(--avatar-art-4)"/><path d="M42 65c3 15 13 23 18 23s15-8 18-23c-7 5-11 7-18 7s-11-2-18-7Z" fill="var(--avatar-art-5)"/><circle cx="47" cy="56" r="4" fill="var(--avatar-art-6)"/><circle cx="73" cy="56" r="4" fill="var(--avatar-art-6)"/><path d="m58 68 2 3 2-3" fill="none" stroke="var(--avatar-art-6)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

function Panda({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-7), var(--avatar-art-8))"><circle cx="35" cy="35" r="17" fill="var(--avatar-art-9)"/><circle cx="85" cy="35" r="17" fill="var(--avatar-art-9)"/><path d="M29 59c0-24 18-38 31-38s31 14 31 38c0 27-13 42-31 42S29 86 29 59Z" fill="var(--avatar-art-10)"/><ellipse cx="45" cy="57" rx="10" ry="14" transform="rotate(28 45 57)" fill="var(--avatar-art-9)"/><ellipse cx="75" cy="57" rx="10" ry="14" transform="rotate(-28 75 57)" fill="var(--avatar-art-9)"/><circle cx="47" cy="57" r="3.5" fill="var(--avatar-art-11)"/><circle cx="73" cy="57" r="3.5" fill="var(--avatar-art-11)"/><ellipse cx="60" cy="75" rx="13" ry="10" fill="var(--avatar-art-9)"/><path d="M55 74q5-5 10 0-1 8-5 8t-5-8Z" fill="var(--avatar-art-12)"/></AvatarFrame>;
}

function Owl({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-13), var(--avatar-art-14))"><path d="m28 39-4-24 19 15c11-6 23-6 34 0l19-15-4 24c6 8 7 22 3 35-5 17-16 26-35 26s-30-9-35-26c-4-13-3-27 3-35Z" fill="var(--avatar-art-15)"/><path d="M29 53c0-18 14-29 31-29s31 11 31 29-14 34-31 34-31-16-31-34Z" fill="var(--avatar-art-16)"/><circle cx="45" cy="53" r="13" fill="var(--avatar-art-11)8e9"/><circle cx="75" cy="53" r="13" fill="var(--avatar-art-11)8e9"/><circle cx="45" cy="53" r="5" fill="var(--avatar-art-18)"/><circle cx="75" cy="53" r="5" fill="var(--avatar-art-18)"/><path d="m60 58 7 9-7 6-7-6Z" fill="var(--avatar-art-19)"/><path d="M42 80q18 10 36 0" fill="none" stroke="var(--avatar-art-18)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

function Cat({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-20), var(--avatar-art-21))"><path d="m28 43 2-29 24 20c4-1 8-1 12 0l24-20 2 29c5 8 5 24 0 35-7 15-19 22-35 22s-28-7-35-22c-5-11-5-27 0-35Z" fill="var(--avatar-art-22)"/><path d="m31 23 17 14-16 8ZM89 23 72 37l16 8Z" fill="var(--avatar-art-23)"/><path d="M39 71c5 11 12 16 21 16s16-5 21-16c-7 3-14 5-21 5s-14-2-21-5Z" fill="var(--avatar-art-24)"/><circle cx="46" cy="57" r="4" fill="var(--avatar-art-25)"/><circle cx="74" cy="57" r="4" fill="var(--avatar-art-25)"/><path d="M60 68c2 4 5 4 7 0M35 67l17 4m-17 4 17-2m31-6-17 4m17 4-17-2" fill="none" stroke="var(--avatar-art-25)" strokeLinecap="round" strokeWidth="2"/></AvatarFrame>;
}

function Dog({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-26), var(--avatar-art-27))"><path d="M31 38C18 27 19 14 28 12c9-2 18 9 20 18 8-4 16-4 24 0 2-9 11-20 20-18 9 2 10 15-3 26 5 8 5 23-1 35-7 14-18 21-28 21S39 87 32 73c-6-12-6-27-1-35Z" fill="var(--avatar-art-28)"/><path d="M28 18c-4 4 1 14 12 18-2-9-7-17-12-18ZM92 18c4 4-1 14-12 18 2-9 7-17 12-18Z" fill="var(--avatar-art-29)"/><path d="M42 65c4 13 11 19 18 19s14-6 18-19c-7 4-11 5-18 5s-11-1-18-5Z" fill="var(--avatar-art-30)"/><circle cx="46" cy="55" r="4" fill="var(--avatar-art-31)"/><circle cx="74" cy="55" r="4" fill="var(--avatar-art-31)"/><ellipse cx="60" cy="71" rx="8" ry="5" fill="var(--avatar-art-31)"/><path d="M60 76v5" stroke="var(--avatar-art-31)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

function Rabbit({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-32), var(--avatar-art-33))"><path d="M42 38C29 25 27 1 37 1c10 0 15 17 15 31 5-2 11-2 16 0 0-14 5-31 15-31 10 0 8 24-5 37 6 8 6 22 1 34-6 14-17 21-29 21s-23-7-29-21c-5-12-5-26 1-34Z" fill="var(--avatar-art-34)"/><path d="M39 9c-3 7 0 18 10 28-1-13-4-25-10-28ZM81 9c3 7 0 18-10 28 1-13 4-25 10-28Z" fill="var(--avatar-art-35)"/><circle cx="46" cy="57" r="4" fill="var(--avatar-art-36)"/><circle cx="74" cy="57" r="4" fill="var(--avatar-art-36)"/><path d="m56 69 4 3 4-3M52 76q8 7 16 0" fill="none" stroke="var(--avatar-art-36)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

function Penguin({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-37), var(--avatar-art-38))"><path d="M60 15c-23 0-34 22-34 48 0 26 13 42 34 42s34-16 34-42c0-26-11-48-34-48Z" fill="var(--avatar-art-39)"/><path d="M39 55c0-14 9-25 21-25s21 11 21 25c0 19-8 36-21 36S39 74 39 55Z" fill="var(--avatar-art-40)"/><circle cx="48" cy="49" r="4" fill="var(--avatar-art-11)"/><circle cx="72" cy="49" r="4" fill="var(--avatar-art-11)"/><circle cx="48" cy="49" r="2" fill="var(--avatar-art-39)"/><circle cx="72" cy="49" r="2" fill="var(--avatar-art-39)"/><path d="m52 62 8 5 8-5-8 10Z" fill="var(--avatar-art-41)"/><path d="M35 71 20 81m65-10 15 10" stroke="var(--avatar-art-41)" strokeLinecap="round" strokeWidth="7"/></AvatarFrame>;
}

function Lion({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-42), var(--avatar-art-43))"><circle cx="60" cy="60" r="43" fill="var(--avatar-art-44)"/><path d="M60 24c18 0 31 15 31 36 0 24-13 39-31 39S29 84 29 60c0-21 13-36 31-36Z" fill="var(--avatar-art-45)"/><path d="M35 25c7-13 17-17 25-5 8-12 18-8 25 5-9-5-17-3-25 3-8-6-16-8-25-3Z" fill="var(--avatar-art-46)"/><circle cx="47" cy="57" r="4" fill="var(--avatar-art-47)"/><circle cx="73" cy="57" r="4" fill="var(--avatar-art-47)"/><ellipse cx="60" cy="73" rx="13" ry="10" fill="var(--avatar-art-48)"/><path d="m56 70 4 3 4-3M52 79q8 6 16 0" fill="none" stroke="var(--avatar-art-47)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

function Koala({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-49), var(--avatar-art-50))"><circle cx="32" cy="40" r="19" fill="var(--avatar-art-51)"/><circle cx="88" cy="40" r="19" fill="var(--avatar-art-51)"/><circle cx="32" cy="40" r="10" fill="var(--avatar-art-52)"/><circle cx="88" cy="40" r="10" fill="var(--avatar-art-52)"/><path d="M29 61c0-23 13-36 31-36s31 13 31 36c0 23-13 37-31 37S29 84 29 61Z" fill="var(--avatar-art-53)"/><circle cx="47" cy="57" r="4" fill="var(--avatar-art-54)"/><circle cx="73" cy="57" r="4" fill="var(--avatar-art-54)"/><ellipse cx="60" cy="69" rx="10" ry="14" fill="var(--avatar-art-55)"/><path d="M52 84q8 5 16 0" fill="none" stroke="var(--avatar-art-54)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

function Frog({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-56), var(--avatar-art-57))"><circle cx="40" cy="35" r="20" fill="var(--avatar-art-58)"/><circle cx="80" cy="35" r="20" fill="var(--avatar-art-58)"/><circle cx="40" cy="35" r="11" fill="var(--avatar-art-11)8dc"/><circle cx="80" cy="35" r="11" fill="var(--avatar-art-11)8dc"/><circle cx="40" cy="35" r="5" fill="var(--avatar-art-60)"/><circle cx="80" cy="35" r="5" fill="var(--avatar-art-60)"/><path d="M26 52c0-13 15-22 34-22s34 9 34 22v22c0 18-14 28-34 28S26 92 26 74Z" fill="var(--avatar-art-61)"/><path d="M39 68q21 13 42 0" fill="none" stroke="var(--avatar-art-60)" strokeLinecap="round" strokeWidth="4"/><path d="M45 82q15 8 30 0" fill="none" stroke="var(--avatar-art-62)" strokeLinecap="round" strokeWidth="6"/></AvatarFrame>;
}

function Bear({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-63), var(--avatar-art-64))"><circle cx="35" cy="34" r="17" fill="var(--avatar-art-65)"/><circle cx="85" cy="34" r="17" fill="var(--avatar-art-65)"/><path d="M28 58c0-23 14-36 32-36s32 13 32 36c0 24-13 40-32 40S28 82 28 58Z" fill="var(--avatar-art-66)"/><circle cx="46" cy="55" r="4" fill="var(--avatar-art-67)"/><circle cx="74" cy="55" r="4" fill="var(--avatar-art-67)"/><ellipse cx="60" cy="70" rx="14" ry="11" fill="var(--avatar-art-68)"/><ellipse cx="60" cy="68" rx="6" ry="4" fill="var(--avatar-art-67)"/><path d="M55 78q5 4 10 0" fill="none" stroke="var(--avatar-art-67)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

function Tiger({ ...props }: AvatarProps) {
  return <AvatarFrame {...props} background="linear-gradient(145deg, var(--avatar-art-69), var(--avatar-art-70))"><circle cx="35" cy="35" r="16" fill="var(--avatar-art-71)"/><circle cx="85" cy="35" r="16" fill="var(--avatar-art-71)"/><path d="M27 60c0-25 15-38 33-38s33 13 33 38c0 24-14 38-33 38S27 84 27 60Z" fill="var(--avatar-art-72)"/><path d="m42 34 6 16m-18-5 17 8m31-19-6 16m18-5-17 8M60 24v18m0 25v9" stroke="var(--avatar-art-73)" strokeLinecap="round" strokeWidth="4"/><circle cx="46" cy="58" r="4" fill="var(--avatar-art-74)"/><circle cx="74" cy="58" r="4" fill="var(--avatar-art-74)"/><path d="m55 70 5 4 5-4M52 80q8 5 16 0" fill="none" stroke="var(--avatar-art-74)" strokeLinecap="round" strokeWidth="3"/></AvatarFrame>;
}

export const AVATARS: Record<AvatarKey, { label: string; Component: React.ComponentType<AvatarProps> }> = {
  raposa: { label: "Raposa", Component: Fox },
  panda: { label: "Panda", Component: Panda },
  coruja: { label: "Coruja", Component: Owl },
  gato: { label: "Gato", Component: Cat },
  cachorro: { label: "Cachorro", Component: Dog },
  coelho: { label: "Coelho", Component: Rabbit },
  pinguim: { label: "Pinguim", Component: Penguin },
  leao: { label: "Leão", Component: Lion },
  coala: { label: "Coala", Component: Koala },
  sapo: { label: "Sapo", Component: Frog },
  urso: { label: "Urso", Component: Bear },
  tigre: { label: "Tigre", Component: Tiger },
};

export function getAvatarDefinition(avatar: string) {
  return AVATARS[avatar as AvatarKey] ?? AVATARS.raposa;
}

export function Avatar({ avatar, ...props }: AvatarProps & { avatar: string }) {
  const { Component, label } = getAvatarDefinition(avatar);
  return <Component {...props} label={props.label ?? label} />;
}

export function AvatarPicker({ value, onChange }: { value: AvatarKey; onChange: (avatar: AvatarKey) => void }) {
  return (
    <div className="avatar-picker" role="radiogroup" aria-label="Escolha seu avatar">
      {AVATAR_KEYS.map((key) => {
        const { Component, label } = AVATARS[key];
        const selected = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            className={`avatar-option ${selected ? "avatar-option-selected" : ""}`}
            onClick={() => onChange(key)}
          >
            <Component size={58} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
