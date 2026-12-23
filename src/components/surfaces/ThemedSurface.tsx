import React from 'react';
import type { ViewProps } from 'react-native';

import GlassSurface from './GlassSurface';

type ThemedSurfaceProps = ViewProps & {
  children?: React.ReactNode;
  elevated?: boolean;
  muted?: boolean;
};

const ThemedSurface = ({
  children,
  elevated = true,
  muted = false,
  style,
  ...viewProps
}: ThemedSurfaceProps) => {
  return (
    <GlassSurface
      {...viewProps}
      elevated={elevated}
      surfaceRole={muted ? 'control' : 'card'}
      style={style}
    >
      {children}
    </GlassSurface>
  );
};

export default ThemedSurface;
