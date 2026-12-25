# all lip sync jobs, two at a time
until grep -q R3DONE r3.log; do sleep 5; done
for k in 21:r21 04:s04 01:s01; do n=${k%%:*}; s=${k##*:}; [ -d vid/$s ] && { mv vid/m$n vid/m$n.pt vid/old/; mv vid/$s vid/m$n; }; done
printf '%s\n' "17 felax" "08 felax" "01 marlon" "02 sophia l" "03 andrew" "04 marlon" "09 mia" "10 marlon" "11 andrew" "12 marlon" "13 mia" "14 felax" "15 sophia" "16 mia" "19 andrew" "20 felax" "21 sophia" "22 felax" "23 mia" "24 sophia l" "25 marlon" "26 marlon r" | xargs -P2 -L1 sh -c '../ve/bin/python lip.py "$0" "$1" "${2:-}" 2 2>&1 | grep -v WARN'
echo LIPDONE
