import SpinWheel from "./components/SpinWheel";

import bookIcon from './assets/icons/books_icon.png';
import messageIcon from './assets/icons/message_icon.png';
import movieIcon from './assets/icons/movie_icon.png';
import musicIcon from './assets/icons/music_icon.png';
import albumIcon from './assets/icons/photo_album_icon.png';

export default function App() {

  const options = [
    { label: "Messages", icon: messageIcon },
    { label: "Music", icon: musicIcon },
    { label: "Movies", icon: movieIcon },
    { label: "Books", icon: bookIcon},
    { label: "Photo Album", icon: albumIcon},
  ];

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center">
        <SpinWheel options={options} onFinish={(winner) => alert(`Winner: ${winner.label}`)} />
      </div>
    </div>
  );
}
