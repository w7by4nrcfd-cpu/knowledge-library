import type {Story} from '../content/stories';

export function Artwork({panel,history=false,eager=false}:{panel:number;history?:boolean;eager?:boolean}) {
  const focal=[20,25,19,81,82,73][panel];
  return <div className="story-cover" aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={history?'/history-portraits.webp':'/story-covers.webp'} alt="" width={1536} height={1024}
      loading={eager?'eager':'lazy'} decoding="async" style={{left:-(panel%3)*100+'%',transform:'translateY(-'+focal+'%)'}}/>
  </div>;
}
export function Cover({story,eager=false}:{story:Story;eager?:boolean}) {
  if(story.coverImage)return <div className="story-cover story-cover-individual" aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={story.coverImage} alt="" width={960} height={540} decoding="async" loading={eager?'eager':'lazy'}/>
  </div>;
  return <Artwork panel={story.cover} history={!!story.biography} eager={eager}/>;
}
