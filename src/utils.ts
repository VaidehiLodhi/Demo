import clsx, { ClassValue } from 'clsx';
import ReactDOM from 'react-dom';
import { twMerge } from 'tailwind-merge';

export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}

