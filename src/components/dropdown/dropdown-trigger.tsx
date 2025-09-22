import type { FC, MouseEvent, ReactElement } from 'react';
import { cloneElement, useContext } from 'react';

import { DropdownContext } from './dropdown-context';

interface DropdownButtonProps {
  children: ReactElement;
}

export const DropdownTrigger: FC<DropdownButtonProps> = (props) => {
  const { children } = props;
  const { onTriggerEnter, onTriggerLeave } = useContext(DropdownContext);

  const handleMouseEnter = (event: MouseEvent<HTMLElement>) => {
    (children.props as any)?.onMouseEnter?.(event);
    onTriggerEnter(event);
  };

  const handleMouseLeave = (event: MouseEvent<HTMLElement>) => {
    (children.props as any)?.onMouseLeave?.(event);
    onTriggerLeave(event);
  };

  return cloneElement(children, {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  } as Partial<typeof children.props>);
};
