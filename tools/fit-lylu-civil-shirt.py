"""Tailor the LYLU MakeHuman jersey in its original skin bind frame."""
import argparse
import json
import math
import struct
from pathlib import Path


def curve(y, points):
    """Return a smooth profile and its derivative in metres."""
    for (lo, a), (hi, b) in zip(points, points[1:]):
        if y <= hi:
            if y <= lo:
                return a, 0
            t = (y - lo) / (hi - lo)
            return a + (b - a) * t * t * (3 - 2 * t), (b - a) * 6 * t * (1 - t) / (hi - lo)
    return points[-1][1], 0


def tailor(source):
    json_size = struct.unpack_from("<I", source, 12)[0]
    asset = json.loads(source[20:20 + json_size])
    geometry = bytearray(source[28 + json_size:])

    def layout(accessor_id, fmt):
        accessor = asset["accessors"][accessor_id]
        view = asset["bufferViews"][accessor["bufferView"]]
        offset = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        return offset, view.get("byteStride", struct.calcsize(fmt)), accessor


    primitives = [
        primitive for mesh in asset["meshes"] for primitive in mesh["primitives"]
        if asset["materials"][primitive["material"]]["name"] == "Oversized tee"
    ]
    if len(primitives) != 1:
        raise ValueError("Le maillage doit contenir exactement un t-shirt LYLU.")
    (shirt,) = primitives
    index_id = shirt["indices"]
    index_fmt = {5123: "<H", 5125: "<I"}[asset["accessors"][index_id]["componentType"]]
    start, stride, index = layout(index_id, index_fmt)
    vertices = {struct.unpack_from(index_fmt, geometry, start + i * stride)[0] for i in range(index["count"])}
    pos_start, pos_stride, position = layout(shirt["attributes"]["POSITION"], "<3f")
    normal_start, normal_stride, _ = layout(shirt["attributes"]["NORMAL"], "<3f")

    for i in vertices:
        pos = pos_start + i * pos_stride
        normal = normal_start + i * normal_stride
        x, y, z = struct.unpack_from("<3f", geometry, pos)
        nx, ny, nz = struct.unpack_from("<3f", geometry, normal)
        sx, dx = curve(y, ((.85, .89), (1.02, .83), (1.17, .75), (1.35, .88), (1.50, 1)))
        sz, dz = curve(y, ((.85, .93), (1.04, .84), (1.20, .75), (1.38, .83), (1.50, 1)))
        up, dy = curve(y, ((.85, .093), (1.29, 0)))
        depth = z - .025
        struct.pack_into("<3f", geometry, pos, sx * x, y + up, .025 + sz * depth)

        # Transform normals with the inverse transpose of the local deformation.
        nx, nz = nx / sx, nz / sz
        ny = (ny - dx * x * nx - dz * depth * nz) / (1 + dy)
        length = math.hypot(nx, ny, nz)
        if length:
            struct.pack_into("<3f", geometry, normal, nx / length, ny / length, nz / length)

    coords = [struct.unpack_from("<3f", geometry, pos_start + i * pos_stride) for i in range(position["count"])]
    position["min"] = [min(values) for values in zip(*coords)]
    position["max"] = [max(values) for values in zip(*coords)]
    content = json.dumps(asset, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    content += b" " * (-len(content) % 4)
    header = struct.pack("<4sIIII", b"glTF", 2, 28 + len(content) + len(geometry), len(content), 0x4E4F534A)
    return header + content + struct.pack("<II", len(geometry), 0x004E4942) + geometry


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_bytes(tailor(args.source.read_bytes()))
