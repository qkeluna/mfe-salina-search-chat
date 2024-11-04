/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */

import React from 'react';

interface ListElementProps {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const getClasses = (element: string) => {
  switch (element) {
    case 'list':
      return 'text-base font-semibold my-6 pl-5';
    case 'nested-list':
      return 'text-base font-semibold mt-4 pl-5';
    case 'paragraph':
    default:
      return 'my-6 text-base';
  }
};

const ListElement = ({
  title,
  children,
  className = 'font-semibold text-base my-6 pl-1 min-[450px]:pl-5',
}: ListElementProps) => {
  const renderChildren = (children: React.ReactNode) => {
    if (Array.isArray(children)) {
      return children.map((child, index) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, { key: index });
        }
        return (
          <p key={index} className="font-normal">
            {child}
          </p>
        );
      });
    }
    return <p className="font-normal">{children}</p>;
  };

  return (
    <li className={title ? className : 'font-normal pl-1 min-[450px]:pl-5'}>
      {title ? (
        <>
          <span className="font-semibold">{title}</span>
          <ul className="list-disc">{renderChildren(children)}</ul>
        </>
      ) : (
        <span>{children}</span>
      )}
    </li>
  );
};

export default ListElement;
