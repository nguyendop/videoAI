import React from 'react';
import {Composition, Still} from 'remotion';
import {Hello} from './Hello';
import {Cover, Story, StoryProps} from './Story';
const def: StoryProps = {title: 'Demo', slug: 'demo', fps: 30, scenes: []};
export const Root: React.FC = () => (
  <>
    <Composition id="Hello" component={Hello} durationInFrames={150} fps={30} width={1280} height={720} />
    <Composition id="Story" component={Story} defaultProps={def} durationInFrames={30} fps={30} width={1080} height={1920}
      calculateMetadata={({props}) => ({durationInFrames: Math.max(30, props.scenes.reduce((a, s) => a + s.frames, 0) + 90)})} />
    <Still id="Cover" component={Cover} defaultProps={def} width={1080} height={1920} />
  </>
);
