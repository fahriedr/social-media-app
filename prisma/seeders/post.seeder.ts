import { randPhrase } from "@ngneat/falso";
import { createPost } from "../../src/services/post.service";


export const seederPosts = async (id: number) => {

    const imageList = [
        "https://thumbs.dreamstime.com/b/idyllic-summer-landscape-clear-mountain-lake-alps-45054687.jpg",
        "https://thumbs.dreamstime.com/b/spring-summer-landscape-blue-sky-clouds-river-boat-green-trees-narew-countryside-grass-poland-water-leaves-58070004.jpg",
        "https://thumbs.dreamstime.com/b/landscape-sunset-view-morain-lake-mountain-range-alberta-canada-44613434.jpg"
    ]

    const mediaLength = Math.floor(Math.random() * imageList.length) + 1;

    const media = Array.from({ length: mediaLength }, () => {
        const randomIndex = Math.floor(Math.random() * imageList.length);
        return imageList[randomIndex];
    });

    createPost(id, {
        caption: randPhrase(),
        media
    })
}