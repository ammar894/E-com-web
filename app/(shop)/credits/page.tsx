import type { Metadata } from "next";

export const metadata: Metadata = { title: "Photo credits" };

export default function Credits() {
  return (
    <div className="wrap page narrow">
      <h1>Photo credits</h1>
      <p>The sample photos on this site come from photographers who share their work under open licences. All were resized, and some were cropped.</p>
      <ul className="credits">
        <li>
          Aqua three piece: <a href="https://commons.wikimedia.org/w/index.php?curid=113706038">Cotton kurta pant and dupatta set made in khari print</a> by Ankit fabcul, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
        </li>
        <li>
          Rani pink suit: <a href="https://commons.wikimedia.org/w/index.php?curid=68146521">Shalwar kameez</a> by Harry Kramer, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>
        </li>
        <li>Fabric photos: <a href="https://wordpress.org/photos/">WordPress Photo Directory</a>, CC0</li>
        <li>All other photos: <a href="https://unsplash.com/license">Unsplash</a></li>
      </ul>
    </div>
  );
}
