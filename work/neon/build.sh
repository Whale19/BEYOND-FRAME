source env.sh
g++-14 -O3 -ffast-math -std=c++17 -fopenmp film.cpp -o film && ./film 300 75 | ffmpeg -loglevel error -f rawvideo -pix_fmt rgb24 -s 2796x1290 -i - -vf scale=1398:645 -q:v 2 -y shot%d.jpg
