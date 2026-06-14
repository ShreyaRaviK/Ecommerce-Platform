from db import products_ref


# Example mapping of product ID to image URL
images = {
    "p001": "https://www.incase.com/cdn/shop/files/222-BluetoothErgonomicMouse-WEB-A-BLK.png?v=1737148043&width=5000",
    "p002": "https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/mba13-skyblue-select-202503?wid=1000&hei=10000&fmt=jpeg",
    "p4e0aedfa": "https://dynamic.zacdn.com/UuQKDTNq2ZlR4sgfBexJxj9EZ2o=/filters:quality(70):format(webp)/https://static-my.zacdn.com/p/nicole-9743-6674204-1.jpg",
    "p67e76bf5": "https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/resize-w:450/qD5ws81ddd-bpl-brf-3600avss-refrigerator-492284020-i-1-1200wx1200h.jpeg",
    "p6daf4dc7": "https://davidaugustinc.com/cdn/shop/files/PimaT-ShirtBlack_1000x.jpg?v=1705361274",
    "p884d8edd": "https://m.media-amazon.com/images/I/51Kfeb26xXL._SX522_.jpg",
    "pd26d8628": "https://m.media-amazon.com/images/I/61D3EdXKG5L._SX679_.jpg",
    "pe060ca09": "https://s3.infra.brandquad.io/accounts-media/SHRP/DAM/origin/c1434fea-69c5-11ef-8cbc-3654452754e1.jpg",
    "pe5f1a1e2": "https://www.silkrute.com/images/detailed/4080/31h3fZsHJiL.jpg",
    "pe643714a": "https://www.lg.com/bd/images/washing-machines/md07548386/gallery/fv1413h2ba-front-loader-z01.jpg",
    "pf0e47d64": "https://m.media-amazon.com/images/I/41Jfo7QTeIL._SY675_.jpg",
    "pf4efe411": "https://m.media-amazon.com/images/I/713ADlsr1+L._SX522_.jpg",
    "p48bc610e": "https://timex.ca/cdn/shop/files/T20501.png?v=1758140612&width=900",
    "pb5628cd3": "https://m.media-amazon.com/images/I/319brJ54mNL._SX300_SY300_QL70_FMwebp_.jpg",
    "pec8f0eba":"https://www.lg.com/content/dam/channel/wcms/in/images/split-ac/gallery/q19ynze1/us-q19ynze1-2010x1334-1/US-Q19YNZE1-2010x1334-1.jpg/jcr:content/renditions/thum-1600x1062.jpeg?w=800",
}
for pid, img_url in images.items():
    products_ref.child(pid).update({"image": img_url})
    print(f"✅ Updated {pid} with image URL: {img_url}")