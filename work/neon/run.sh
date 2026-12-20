set -eo pipefail
source env.sh
g++-14 -O3 -ffast-math -std=c++17 -fopenmp film.cpp -o film
./film 300 | ffmpeg -hide_banner -loglevel warning -f rawvideo -pix_fmt rgb24 -s 2796x1290 -framerate 30 -i - -vf 'scale=out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p' -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:v libx264 -threads 6 -preset veryfast -crf 15 -movflags +faststart -an -y ../../outputs/霓光之城_2.5D动态海报.mp4
