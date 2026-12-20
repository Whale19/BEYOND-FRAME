set -eo pipefail
main='../../outputs/胡晨宇_2.5D互动海报合集_高清版.mp4'
small='../../outputs/胡晨宇_2.5D互动海报合集_提交版.mp4'
ffmpeg -v error -y -i visuals.mp4 -i score.wav -map 0:v -map 1:a -c:v copy -c:a aac -ar 48000 -b:a 192k -af 'volume=-1.35dB,afade=t=out:st=59.55:d=0.45' -metadata title='游戏角色海报 2.5D 空间重建与交互式动态呈现' -metadata artist='胡晨宇' -movflags +faststart "$main"
for n in 1 2; do
  args=(-i "$main" -vf 'scale=1280:720:flags=lanczos,format=yuv420p' -c:v libx264 -threads 6 -preset fast -profile:v high -level:v 4.0 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -b:v 3380k -g 60 -pass "$n" -passlogfile poster720)
  if [ "$n" = 1 ]; then ffmpeg -v error -y "${args[@]}" -an -f null /dev/null; else ffmpeg -v error -y "${args[@]}" -c:a aac -b:a 144k -movflags +faststart "$small";fi
done
for name in "$main" "$small";do
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate -of compact "$name"
ffmpeg -v error -xerror -i "$name" -map 0:v -map 0:a -f null -
done
ffmpeg -v error -y -ss 56.8 -i "$small" -frames:v 1 scan-small.png
ffmpeg -v error -y -i "$main" -vf 'select=eq(n\,70)+eq(n\,168)+eq(n\,194)+eq(n\,346)+eq(n\,535)+eq(n\,646)+eq(n\,812)+eq(n\,967)+eq(n\,1129)+eq(n\,1453)+eq(n\,1540)+eq(n\,1712),scale=448:252:flags=area,tile=3x4:padding=3:color=black' -frames:v 1 -q:v 2 sheet.jpg
