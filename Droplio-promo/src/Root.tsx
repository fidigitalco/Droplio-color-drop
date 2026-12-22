import React from 'react';
import { Composition } from 'remotion';
import { Cover } from './Cover';
import { Story, STORY_TOTAL, type StoryProps } from './Story';

export const Root: React.FC = () => (
  <>
  <Composition id="HighlightCover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition
    id="DroplioStory"
    component={Story}
    durationInFrames={STORY_TOTAL}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ lang: 'az' } as StoryProps}
  />
  </>
);
